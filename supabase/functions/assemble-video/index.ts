import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return reply({ ok: false, errorCode: 'METHOD_NOT_ALLOWED' }, 405);

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const shotstackKey = Deno.env.get('SHOTSTACK_API_KEY') ?? '';
  if (!supabaseUrl || !anonKey || !serviceKey) return reply({ ok: false, errorCode: 'EDGE_ENV_NOT_CONFIGURED' }, 500);
  if (!shotstackKey) return reply({ ok: false, errorCode: 'SHOTSTACK_NOT_CONFIGURED' }, 503);

  const authorization = req.headers.get('Authorization') ?? '';
  if (!authorization.toLowerCase().startsWith('bearer ')) return reply({ ok: false, errorCode: 'AUTH_REQUIRED' }, 401);
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser();
  if (authError || !authData.user) return reply({ ok: false, errorCode: 'AUTH_REQUIRED' }, 401);

  let payload: { requestId?: string; action?: string };
  try { payload = await req.json(); } catch { return reply({ ok: false, errorCode: 'INVALID_JSON' }, 400); }
  const requestId = payload.requestId?.trim() ?? '';
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) {
    return reply({ ok: false, errorCode: 'INVALID_REQUEST_ID' }, 400);
  }

  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const userId = authData.user.id;
  const { data: video, error: requestError } = await db.from('video_requests')
    .select('*').eq('id', requestId).eq('user_id', userId).maybeSingle();
  if (requestError) return reply({ ok: false, errorCode: 'DB_LOAD_FAILED' }, 500);
  if (!video) return reply({ ok: false, errorCode: 'PROJECT_NOT_FOUND' }, 404);

  if (payload.action === 'status') {
    if (!video.assembly_render_id) return reply({ ok: true, status: video.assembly_status ?? 'not_started' });
    const response = await fetch(`https://api.shotstack.io/edit/stage/render/${encodeURIComponent(video.assembly_render_id)}`, {
      headers: { 'x-api-key': shotstackKey, Accept: 'application/json' },
    });
    const body = await response.json();
    if (!response.ok) return reply({ ok: false, errorCode: 'SHOTSTACK_STATUS_FAILED', providerMessage: body.message ?? 'Could not retrieve render status.' }, 502);
    const render = body.response ?? body;
    const renderStatus = String(render.status ?? 'queued').toLowerCase();
    const finalUrl = renderStatus === 'done' ? (render.url ?? null) : null;
    const updates = {
      assembly_status: renderStatus,
      final_video_url: finalUrl,
      ...(finalUrl ? { output_video_url: finalUrl, status: 'completed' } : {}),
      ...(renderStatus === 'failed' ? { status: 'failed', error_message: render.error ?? 'Shotstack render failed.' } : {}),
    };
    await db.from('video_requests').update(updates).eq('id', requestId).eq('user_id', userId);
    await db.from('video_projects').update(updates).eq('request_id', requestId).eq('user_id', userId);
    return reply({ ok: true, requestId, status: renderStatus === 'done' ? 'completed' : renderStatus, assemblyStatus: renderStatus, finalVideoUrl: finalUrl, renderId: video.assembly_render_id });
  }

  if (video.assembly_render_id) return reply({ ok: true, requestId, status: video.assembly_status ?? 'processing', renderId: video.assembly_render_id, message: 'A render already exists; use action=status to check it.' });
  const { data: segments, error: segmentsError } = await db.from('video_generation_segments')
    .select('segment_index,duration_seconds,status,output_video_url')
    .eq('request_id', requestId).eq('user_id', userId).order('segment_index', { ascending: true });
  if (segmentsError) return reply({ ok: false, errorCode: 'SEGMENTS_LOAD_FAILED' }, 500);
  if (!segments?.length) return reply({ ok: false, errorCode: 'NO_SEGMENTS' }, 409);
  const incomplete = segments.filter((s: any) => s.status !== 'completed' || !s.output_video_url);
  if (incomplete.length) return reply({ ok: false, errorCode: 'SEGMENTS_NOT_READY', incompleteSegments: incomplete.length }, 409);

  const targetDuration = Number(video.target_duration_seconds);
  if (![300, 600, 900].includes(targetDuration)) return reply({ ok: false, errorCode: 'INVALID_TARGET_DURATION' }, 400);
  const actualDuration = segments.reduce((sum: number, s: any) => sum + Number(s.duration_seconds), 0);
  if (Math.abs(actualDuration - targetDuration) > 10) return reply({ ok: false, errorCode: 'SEGMENT_DURATION_MISMATCH', targetDuration, actualDuration }, 409);

  let start = 0;
  const clips = segments.map((segment: any) => {
    const clip = {
      asset: { type: 'video', src: segment.output_video_url, trim: 0 },
      start,
      length: Number(segment.duration_seconds),
      fit: 'cover',
    };
    start += Number(segment.duration_seconds);
    return clip;
  });
  const renderResponse = await fetch('https://api.shotstack.io/edit/stage/render', {
    method: 'POST',
    headers: { 'x-api-key': shotstackKey, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ timeline: { background: '#000000', tracks: [{ clips }] }, output: { format: 'mp4', resolution: 'sd' } }),
  });
  const renderBody = await renderResponse.json();
  const render = renderBody.response ?? renderBody;
  if (!renderResponse.ok || !render.id) return reply({ ok: false, errorCode: 'SHOTSTACK_RENDER_FAILED', providerMessage: renderBody.message ?? renderBody.error ?? 'Shotstack rejected the render.' }, 502);

  const updates = { assembly_provider: 'shotstack_sandbox', assembly_render_id: render.id, assembly_status: render.status ?? 'queued', status: 'processing' };
  const { error: saveError } = await db.from('video_requests').update(updates).eq('id', requestId).eq('user_id', userId);
  if (saveError) return reply({ ok: false, errorCode: 'RENDER_ID_SAVE_FAILED', renderId: render.id }, 500);
  await db.from('video_projects').update(updates).eq('request_id', requestId).eq('user_id', userId);
  return reply({ ok: true, requestId, renderId: render.id, assemblyStatus: render.status ?? 'queued', mode: 'sandbox', message: 'Sandbox render queued; output contains a watermark.' }, 202);
});