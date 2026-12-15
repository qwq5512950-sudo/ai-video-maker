// Supabase Edge Function: generate-video
// Secure server-side orchestrator for AI Video Maker.
// All AI provider API keys and Supabase service keys live ONLY in Supabase Edge Secrets (Deno.env).
// No paid external AI provider API is called until AI_VIDEO_PROVIDER_API_KEY is configured by the project owner.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type RequestStatus = 'saved' | 'processing' | 'completed' | 'failed';

interface DispatchPayload {
  requestId?: string;
  action?: 'dispatch' | 'status';
  mode?: 'demo' | 'provider';
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value.trim()
  );
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, errorCode: 'METHOD_NOT_ALLOWED' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

  if (!supabaseUrl || !supabaseAnonKey) {
    return jsonResponse({ ok: false, errorCode: 'EDGE_ENV_NOT_CONFIGURED' }, 500);
  }

  const authHeader = req.headers.get('Authorization') ?? '';
  if (!authHeader.toLowerCase().startsWith('bearer ')) {
    return jsonResponse({ ok: false, errorCode: 'AUTH_REQUIRED' }, 401);
  }

  // 1. Verify caller identity strictly via Supabase Auth JWT
  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  });

  const { data: authData, error: authError } = await userClient.auth.getUser();
  if (authError || !authData?.user) {
    return jsonResponse({ ok: false, errorCode: 'AUTH_REQUIRED' }, 401);
  }

  const activeUserId = authData.user.id;

  let payload: DispatchPayload;
  try {
    payload = (await req.json()) as DispatchPayload;
  } catch {
    return jsonResponse({ ok: false, errorCode: 'INVALID_JSON' }, 400);
  }

  const requestId = typeof payload.requestId === 'string' ? payload.requestId.trim() : '';
  if (!requestId || !isUuid(requestId)) {
    return jsonResponse({ ok: false, errorCode: 'INVALID_REQUEST_ID' }, 400);
  }

  const action = payload.action === 'status' ? 'status' : 'dispatch';
  const requestedMode = payload.mode === 'provider' ? 'provider' : 'demo';

  // Use user-scoped client (respects RLS) or service client with explicit user_id ownership check
  const dbClient = supabaseServiceRoleKey
    ? createClient(supabaseUrl, supabaseServiceRoleKey, { auth: { persistSession: false } })
    : userClient;

  // 2. Load request and verify ownership
  const { data: videoRequest, error: fetchError } = await dbClient
    .from('video_requests')
    .select('*')
    .eq('id', requestId)
    .eq('user_id', activeUserId)
    .maybeSingle();

  if (fetchError) {
    return jsonResponse({ ok: false, errorCode: 'DB_LOAD_FAILED' }, 500);
  }
  if (!videoRequest) {
    return jsonResponse({ ok: false, errorCode: 'PROJECT_NOT_FOUND' }, 404);
  }

  if (action === 'status') {
    return jsonResponse({
      ok: true,
      requestId: videoRequest.id,
      status: videoRequest.status as RequestStatus,
      providerRequired: Boolean(videoRequest.provider_required),
      providerConnected: Boolean(Deno.env.get('AI_VIDEO_PROVIDER_API_KEY')),
      errorMessage: videoRequest.error_message ?? null,
      providerName: (videoRequest as { provider_name?: string | null }).provider_name ?? null,
      providerJobId: (videoRequest as { provider_job_id?: string | null }).provider_job_id ?? null,
      outputVideoUrl: (videoRequest as { output_video_url?: string | null }).output_video_url ?? null,
    });
  }

  // 3. Free Demo Mode or Unconfigured Paid Provider:
  // Never call paid APIs and never simulate a fake generated video.
  const providerName = (Deno.env.get('AI_VIDEO_PROVIDER') ?? '').trim();
  const providerApiKey = (Deno.env.get('AI_VIDEO_PROVIDER_API_KEY') ?? '').trim();

  if (requestedMode === 'demo' || !providerApiKey || !providerName) {
    return jsonResponse({
      ok: true,
      mode: 'demo',
      providerConnected: false,
      requestId: videoRequest.id,
      status: videoRequest.status as RequestStatus,
      providerRequired: true,
      messageCode: 'DEMO_MODE_NO_REAL_VIDEO',
    });
  }

  // 4. Future Paid Provider Integration Entry Point (runs ONLY when Edge Secrets are explicitly configured)
  // Step A: Verify credits balance before starting external job
  const { data: profile } = await dbClient
    .from('profiles')
    .select('credits_balance')
    .eq('id', activeUserId)
    .maybeSingle();

  if (profile && profile.credits_balance < videoRequest.estimated_credits) {
    return jsonResponse(
      {
        ok: false,
        errorCode: 'INSUFFICIENT_CREDITS',
        requiredCredits: videoRequest.estimated_credits,
        availableCredits: profile.credits_balance,
      },
      402
    );
  }

  // Step B: Mark request and linked project as processing before dispatching to external provider
  const processingTimestamp = new Date().toISOString();
  const { error: markProcessingError } = await dbClient
    .from('video_requests')
    .update({
      status: 'processing',
      error_message: null,
      updated_at: processingTimestamp,
    })
    .eq('id', videoRequest.id)
    .eq('user_id', activeUserId);

  if (markProcessingError) {
    return jsonResponse({ ok: false, errorCode: 'DB_UPDATE_FAILED' }, 500);
  }

  await dbClient
    .from('video_projects')
    .update({
      status: 'processing',
      error_message: null,
      updated_at: processingTimestamp,
    })
    .eq('request_id', videoRequest.id)
    .eq('user_id', activeUserId);

  // Step C: Provider adapter placeholder — wire Runway / Luma / Veo HTTP calls here in Phase 3
  // Returning safe fallback status until the chosen provider adapter is activated.
  const fallbackTimestamp = new Date().toISOString();
  const pendingMessage = `Provider adapter for "${providerName}" is awaiting implementation.`;
  await dbClient
    .from('video_requests')
    .update({
      status: 'saved',
      provider_required: true,
      error_message: pendingMessage,
      updated_at: fallbackTimestamp,
    })
    .eq('id', videoRequest.id)
    .eq('user_id', activeUserId);

  await dbClient
    .from('video_projects')
    .update({
      status: 'saved',
      provider_required: true,
      error_message: pendingMessage,
      updated_at: fallbackTimestamp,
    })
    .eq('request_id', videoRequest.id)
    .eq('user_id', activeUserId);

  return jsonResponse({
    ok: true,
    mode: 'provider',
    providerConnected: false,
    providerName,
    requestId: videoRequest.id,
    status: 'saved',
    messageCode: 'PROVIDER_ADAPTER_PENDING',
  });
});
