-- ============================================================================
-- AI Video Maker — Optional Additive Migration for Edge Function Provider Metadata
-- Safe & Idempotent: Adds nullable provider/output columns only.
-- Preserves all existing tables, rows, triggers, and RLS policies.
-- ============================================================================

begin;

alter table public.video_requests add column if not exists provider_name text;
alter table public.video_requests add column if not exists provider_job_id text;
alter table public.video_requests add column if not exists output_video_url text;

commit;

notify pgrst, 'reload schema';
