# Production deployment

## Vercel (Vite + React)

1. Import this GitHub repository into a Vercel project: `qwq5512950-sudo/ai-video-maker`.
2. Keep the framework preset as **Vite**.
3. Set the build command to `bun run build` (or `npm run build` if Bun is unavailable).
4. Set the output directory to `dist`.
5. Add these environment variables for **Production**, **Preview**, and **Development**:
   - `VITE_SUPABASE_URL`: the Supabase project URL.
   - `VITE_SUPABASE_PUBLISHABLE_KEY`: the Supabase publishable key (or the legacy anon key if that is what the project currently uses).
6. Deploy, then test sign-up/sign-in, create a video request, and verify that the request is sent to the Supabase Edge Function.

## Security

- Never put `MAGIC_HOUR_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, or any other secret in a `VITE_*` variable. Vite exposes `VITE_*` values to browser code.
- Keep `MAGIC_HOUR_API_KEY` and `AI_VIDEO_PROVIDER` as Supabase Edge Function secrets only.
- The production video workflow is not considered verified until a signed-in user can submit a request, the Edge Function returns a provider job ID, and a later status check stores a completed MP4 URL.

## Current app settings

- Framework: Vite + React + TypeScript
- Build command: `bun run build`
- Output directory: `dist`
- Client-side route fallback: configured in `vercel.json`
