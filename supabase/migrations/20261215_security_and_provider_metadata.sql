-- AI Video Maker: additive provider metadata + profile privilege hardening.
-- Review this migration before applying it to any existing production database.

begin;

alter table public.video_requests
  add column if not exists provider_name text,
  add column if not exists provider_job_id text,
  add column if not exists output_video_url text;

alter table public.video_projects
  add column if not exists provider_name text,
  add column if not exists provider_job_id text,
  add column if not exists output_video_url text;

-- Browser clients must not be able to grant plans or mint credits by editing profiles.
drop policy if exists "Users can update their own profile" on public.profiles;

commit;

notify pgrst, 'reload schema';
