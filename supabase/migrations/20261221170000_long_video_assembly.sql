-- Long-form video foundation: keep per-clip duration separate from requested final duration.
alter table public.video_requests
  add column if not exists target_duration_seconds integer,
  add column if not exists assembly_provider text,
  add column if not exists assembly_render_id text,
  add column if not exists assembly_status text,
  add column if not exists final_video_url text;

alter table public.video_projects
  add column if not exists target_duration_seconds integer,
  add column if not exists assembly_provider text,
  add column if not exists assembly_render_id text,
  add column if not exists assembly_status text,
  add column if not exists final_video_url text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'video_requests_target_duration_check') then
    alter table public.video_requests add constraint video_requests_target_duration_check
      check (target_duration_seconds is null or target_duration_seconds in (300, 600, 900)) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'video_projects_target_duration_check') then
    alter table public.video_projects add constraint video_projects_target_duration_check
      check (target_duration_seconds is null or target_duration_seconds in (300, 600, 900)) not valid;
  end if;
end $$;

create table if not exists public.video_generation_segments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.video_requests(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  segment_index integer not null check (segment_index > 0),
  prompt text not null,
  duration_seconds integer not null check (duration_seconds between 3 and 10),
  status text not null default 'queued' check (status in ('queued','processing','completed','failed')),
  provider_name text,
  provider_job_id text,
  output_video_url text,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (request_id, segment_index)
);

create index if not exists idx_video_segments_request_order
  on public.video_generation_segments(request_id, segment_index);
create index if not exists idx_video_segments_user
  on public.video_generation_segments(user_id, created_at desc);

alter table public.video_generation_segments enable row level security;

drop policy if exists "Users can view their own video segments" on public.video_generation_segments;
create policy "Users can view their own video segments"
  on public.video_generation_segments for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own video segments" on public.video_generation_segments;
create policy "Users can insert their own video segments"
  on public.video_generation_segments for insert to authenticated
  with check (auth.uid() = user_id and exists (
    select 1 from public.video_requests r where r.id = request_id and r.user_id = auth.uid()
  ));

drop policy if exists "Users can update their own video segments" on public.video_generation_segments;
create policy "Users can update their own video segments"
  on public.video_generation_segments for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update on public.video_generation_segments to authenticated;
