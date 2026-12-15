# Supabase Edge Functions — AI Video Maker

## Architecture
- `generate-video`: Verifies the caller's Supabase Auth JWT, confirms `video_requests.user_id === auth.uid()`, supports free Demo Mode (zero paid API calls), and provides the isolated server-side entry point for future AI video providers.
- All secret keys (`SUPABASE_SERVICE_ROLE_KEY`, `AI_VIDEO_PROVIDER`, `AI_VIDEO_PROVIDER_API_KEY`) stay exclusively in Supabase Edge Function Secrets and are never exposed to the frontend.

## Deployment Steps (when ready)
1. Install and link Supabase CLI:
   `npx supabase login && npx supabase link --project-ref <YOUR_PROJECT_REF>`
2. Deploy the function:
   `npx supabase functions deploy generate-video`
3. (Optional, future paid phase) Set provider secrets in Supabase:
   `npx supabase secrets set AI_VIDEO_PROVIDER=runway AI_VIDEO_PROVIDER_API_KEY=<SECRET_KEY>`
