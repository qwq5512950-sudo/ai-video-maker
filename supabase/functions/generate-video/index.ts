
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return reply({ ok: false, errorCode: 'METHOD_NOT_ALLOWED' }, 405);
  }

  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const magicKey = Deno.env.get('MAGIC_HOUR_API_KEY') ?? Deno.env.get('AI_VIDEO_PROVIDER_API_KEY') ?? '';
  const provider = Deno.env.get('AI_VIDEO_PROVIDER') ?? (magicKey ? 'magichour' : '');

  if (!url || !anonKey) {
    return reply({ ok: false, errorCode: 'EDGE_ENV_NOT_CONFIGURED' }, 500);
  }

  const authorization = req.headers.get('Authorization') ?? '';

  if (!authorization.toLowerCase().startsWith('bearer ')) {
    return reply({ ok: false, errorCode: 'AUTH_REQUIRED' }, 401);
  }

  const userClient = createClient(url, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false },
  });

  const { data: authData, error: authError } =
    await userClient.auth.getUser();

  if (authError || !authData.user) {
    return reply({ ok: false, errorCode: 'AUTH_REQUIRED' }, 401);
  }

  const userId = authData.user.id;

  let payload: {
    requestId?: string;
    action?: string;
  };

  try {
    payload = await req.json();
  } catch {
    return reply({ ok: false, errorCode: 'INVALID_JSON' }, 400);
  }

  const requestId = payload.requestId?.trim() ?? '';

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) {
    return reply({ ok: false, errorCode: 'INVALID_REQUEST_ID' }, 400);
  }

  const db = serviceKey
    ? createClient(url, serviceKey, {
        auth: { persistSession: false },
      })
    : userClient;

  const { data: video, error: loadError } = await db
    .from('video_requests')
    .select('*')
    .eq('id', requestId)
    .eq('user_id', userId)
    .maybeSingle();

  if (loadError) {
    return reply({ ok: false, errorCode: 'DB_LOAD_FAILED' }, 500);
  }

  if (!video) {
    return reply({ ok: false, errorCode: 'PROJECT_NOT_FOUND' }, 404);
  }

  if (!magicKey || provider.trim().toLowerCase() !== 'magichour') {
    return reply({
      ok: false,
      errorCode: 'PROVIDER_NOT_CONFIGURED',
      message: 'Magic Hour API key or provider configuration is missing.',
    }, 503);
  }

  // Check an existing generation job without charging again.
  if (payload.action === 'status' || video.provider_job_id) {
    if (!video.provider_job_id) {
      return reply({
        ok: true,
        requestId,
        status: video.status,
        message: 'No provider job has been created yet.',
      });
    }

    const statusResponse = await fetch(
      `https://api.magichour.ai/v1/video-projects/${encodeURIComponent(video.provider_job_id)}`,
      {
        headers: {
          Authorization: `Bearer ${magicKey}`,
          Accept: 'application/json',
        },
      },
    );

    const result = await statusResponse.json();

    if (!statusResponse.ok) {
      return reply({
        ok: false,
        errorCode: 'PROVIDER_STATUS_FAILED',
        providerMessage: result.message ?? 'Could not retrieve video status.',
      }, 502);
    }

    const providerStatus = result.status;
    const newStatus =
      providerStatus === 'complete' ? 'completed' :
      providerStatus === 'error' || providerStatus === 'canceled' ? 'failed' :
      'processing';

    const outputUrl =
      providerStatus === 'complete' && Array.isArray(result.downloads)
        ? result.downloads[0]?.url ?? null
        : video.output_video_url;

    const { error: updateError } = await db
      .from('video_requests')
      .update({
        status: newStatus,
        output_video_url: outputUrl,
        error_message: providerStatus === 'error'
          ? JSON.stringify(result.error ?? 'Video generation failed')
          : null,
      })
      .eq('id', requestId)
      .eq('user_id', userId);

    if (updateError) {
      return reply({ ok: false, errorCode: 'DB_UPDATE_FAILED' }, 500);
    }

    // Keep the user's project list synchronized with the canonical request row.
    await db
      .from('video_projects')
      .update({
        status: newStatus,
        output_video_url: outputUrl,
        provider_name: 'magichour',
        provider_job_id: video.provider_job_id,
        error_message: providerStatus === 'error'
          ? JSON.stringify(result.error ?? 'Video generation failed')
          : null,
      })
      .eq('request_id', requestId)
      .eq('user_id', userId);

    return reply({
      ok: true,
      mode: 'provider',
      providerConnected: true,
      providerName: 'magichour',
      requestId,
      status: newStatus,
      providerStatus,
      outputVideoUrl: outputUrl,
      providerJobId: video.provider_job_id,
    });
  }

  if (!video.prompt?.trim()) {
    return reply({ ok: false, errorCode: 'PROMPT_REQUIRED' }, 400);
  }

  const duration = Number(video.duration_seconds);

  if (![3, 5, 10, 15, 30].includes(duration)) {
    return reply({ ok: false, errorCode: 'INVALID_DURATION' }, 400);
  }

  // The connected Magic Hour account is currently on the Free tier (10-second limit).
  // Reject longer requests before calling the paid provider endpoint.
  if (duration > 10) {
    return reply({
      ok: false,
      errorCode: 'FREE_PLAN_DURATION_LIMIT',
      message: 'The connected Magic Hour Free plan supports videos up to 10 seconds.',
    }, 400);
  }

  // Create a REAL video generation job.
  const generationResponse = await fetch(
    'https://api.magichour.ai/v1/text-to-video',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${magicKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
        // Repeated dispatches for the same request must not create duplicate paid jobs.
        'Idempotency-Key': requestId,
      },
      body: JSON.stringify({
        end_seconds: duration,
        style: { prompt: video.prompt },
        aspect_ratio: video.aspect_ratio || '16:9',
        audio: false,
        model: 'ltx-2.5',
        resolution: '480p',
        name: video.title || 'AI Video Maker Project',
      }),
    },
  );

  const generated = await generationResponse.json();

  if (!generationResponse.ok || !generated.id) {
    return reply({
      ok: false,
      errorCode: 'VIDEO_GENERATION_FAILED',
      providerMessage: generated.message ?? generated.error ?? 'Magic Hour request failed.',
    }, 502);
  }

  const { error: saveError } = await db
    .from('video_requests')
    .update({
      status: 'processing',
      provider_required: true,
      provider_name: 'magichour',
      provider_job_id: generated.id,
      error_message: null,
    })
    .eq('id', requestId)
    .eq('user_id', userId);

  if (saveError) {
    return reply({
      ok: false,
      errorCode: 'DB_SAVE_FAILED',
      providerJobId: generated.id,
      message: 'The provider created a job, but saving its ID failed.',
    }, 500);
  }

  await db
    .from('video_projects')
    .update({
      status: 'processing',
      provider_required: true,
      provider_name: 'magichour',
      provider_job_id: generated.id,
      error_message: null,
    })
    .eq('request_id', requestId)
    .eq('user_id', userId);

  return reply({
    ok: true,
    mode: 'provider',
    providerConnected: true,
    providerName: 'magichour',
    requestId,
    providerJobId: generated.id,
    status: 'processing',
    creditsCharged: generated.credits_charged ?? null,
    message: 'Real video generation has started.',
  }, 202);
});
