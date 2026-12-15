-- AI Video Maker — Safe, Idempotent Migration: Connect public.video_projects & public.video_requests
-- Safe to run multiple times in Supabase SQL Editor. Preserves all existing tables, rows, and RLS policies.

create extension if not exists "pgcrypto";

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Ensure public.video_projects exists with required columns, constraints, and RLS
create table if not exists public.video_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  request_id uuid references public.video_requests (id) on delete set null,
  title text not null default 'Untitled Video Project',
  prompt text not null default '',
  style text not null default 'cinematic',
  duration_seconds integer not null default 10,
  aspect_ratio text not null default '16:9',
  estimated_credits integer not null default 25,
  status text not null default 'saved',
  provider_required boolean not null default true,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Add missing columns safely if video_projects already existed with an older shape
alter table public.video_projects add column if not exists id uuid default gen_random_uuid();
alter table public.video_projects add column if not exists user_id uuid default auth.uid();
alter table public.video_projects add column if not exists request_id uuid;
alter table public.video_projects add column if not exists title text;
alter table public.video_projects add column if not exists prompt text;
alter table public.video_projects add column if not exists style text;
alter table public.video_projects add column if not exists duration_seconds integer;
alter table public.video_projects add column if not exists aspect_ratio text;
alter table public.video_projects add column if not exists estimated_credits integer;
alter table public.video_projects add column if not exists status text;
alter table public.video_projects add column if not exists provider_required boolean;
alter table public.video_projects add column if not exists error_message text;
alter table public.video_projects add column if not exists created_at timestamptz;
alter table public.video_projects add column if not exists updated_at timestamptz;

-- Backfill nullable defaults on existing rows before enforcing NOT NULL
update public.video_projects
set
  prompt = coalesce(prompt, ''),
  title = coalesce(
    nullif(btrim(title), ''),
    case
      when length(btrim(coalesce(prompt, ''))) > 48
        then left(btrim(prompt), 48) || '...'
      when length(btrim(coalesce(prompt, ''))) > 0
        then btrim(prompt)
      else 'Untitled Video Project'
    end
  ),
  style = coalesce(nullif(btrim(style), ''), 'cinematic'),
  duration_seconds = coalesce(duration_seconds, 10),
  aspect_ratio = coalesce(nullif(btrim(aspect_ratio), ''), '16:9'),
  estimated_credits = case
    when estimated_credits is null or estimated_credits <= 0 then 25
    else estimated_credits
  end,
  status = coalesce(nullif(btrim(status), ''), 'saved'),
  provider_required = coalesce(provider_required, true),
  created_at = coalesce(created_at, now()),
  updated_at = coalesce(updated_at, created_at, now())
where
  prompt is null
  or title is null
  or btrim(title) = ''
  or style is null
  or btrim(style) = ''
  or duration_seconds is null
  or aspect_ratio is null
  or btrim(aspect_ratio) = ''
  or estimated_credits is null
  or estimated_credits <= 0
  or status is null
  or btrim(status) = ''
  or provider_required is null
  or created_at is null
  or updated_at is null;

alter table public.video_projects alter column id set default gen_random_uuid();
alter table public.video_projects alter column user_id set default auth.uid();
alter table public.video_projects alter column title set default 'Untitled Video Project';
alter table public.video_projects alter column title set not null;
alter table public.video_projects alter column prompt set default '';
alter table public.video_projects alter column prompt set not null;
alter table public.video_projects alter column style set default 'cinematic';
alter table public.video_projects alter column style set not null;
alter table public.video_projects alter column duration_seconds set default 10;
alter table public.video_projects alter column duration_seconds set not null;
alter table public.video_projects alter column aspect_ratio set default '16:9';
alter table public.video_projects alter column aspect_ratio set not null;
alter table public.video_projects alter column estimated_credits set default 25;
alter table public.video_projects alter column estimated_credits set not null;
alter table public.video_projects alter column status set default 'saved';
alter table public.video_projects alter column status set not null;
alter table public.video_projects alter column provider_required set default true;
alter table public.video_projects alter column provider_required set not null;
alter table public.video_projects alter column created_at set default now();
alter table public.video_projects alter column created_at set not null;
alter table public.video_projects alter column updated_at set default now();
alter table public.video_projects alter column updated_at set not null;

do $$
declare
  c record;
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.video_projects'::regclass
      and contype = 'p'
  ) then
    alter table public.video_projects add primary key (id);
  end if;

  if not exists (
    select 1 from public.video_projects where user_id is null
  ) then
    alter table public.video_projects alter column user_id set not null;
  end if;

  if not exists (
    select 1
    from pg_constraint con
    join pg_attribute att
      on att.attrelid = con.conrelid
     and att.attnum = any(con.conkey)
    where con.conrelid = 'public.video_projects'::regclass
      and con.contype = 'f'
      and att.attname = 'user_id'
  ) then
    alter table public.video_projects
      add constraint video_projects_user_id_fkey
      foreign key (user_id) references auth.users (id) on delete cascade not valid;
  end if;

  if not exists (
    select 1
    from pg_constraint con
    join pg_attribute att
      on att.attrelid = con.conrelid
     and att.attnum = any(con.conkey)
    where con.conrelid = 'public.video_projects'::regclass
      and con.contype = 'f'
      and att.attname = 'request_id'
  ) then
    alter table public.video_projects
      add constraint video_projects_request_id_fkey
      foreign key (request_id) references public.video_requests (id) on delete set null not valid;
  end if;

  for c in
    select distinct con.conname
    from pg_constraint con
    join pg_attribute att
      on att.attrelid = con.conrelid
     and att.attnum = any(con.conkey)
    where con.conrelid = 'public.video_projects'::regclass
      and con.contype = 'c'
      and att.attname in ('status', 'duration_seconds', 'aspect_ratio', 'estimated_credits')
  loop
    execute format('alter table public.video_projects drop constraint if exists %I', c.conname);
  end loop;
end
$$;

alter table public.video_projects
  add constraint video_projects_duration_seconds_check
  check (duration_seconds in (5, 10, 15, 30)) not valid;

alter table public.video_projects
  add constraint video_projects_aspect_ratio_check
  check (aspect_ratio in ('9:16', '16:9', '1:1')) not valid;

alter table public.video_projects
  add constraint video_projects_estimated_credits_check
  check (estimated_credits > 0) not valid;

alter table public.video_projects
  add constraint video_projects_status_check
  check (status in ('saved', 'processing', 'completed', 'failed', 'awaiting_provider', 'draft')) not valid;

create index if not exists idx_video_projects_user_created
  on public.video_projects (user_id, created_at desc);

create index if not exists idx_video_projects_request_id
  on public.video_projects (request_id);

-- 2. Enable RLS and user-scoped policies on public.video_projects
alter table public.video_projects enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.video_projects to authenticated;

drop policy if exists "Users can view their own video projects" on public.video_projects;
create policy "Users can view their own video projects"
  on public.video_projects for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own video projects" on public.video_projects;
create policy "Users can insert their own video projects"
  on public.video_projects for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own video projects" on public.video_projects;
create policy "Users can update their own video projects"
  on public.video_projects for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own video projects" on public.video_projects;
create policy "Users can delete their own video projects"
  on public.video_projects for delete
  to authenticated
  using (auth.uid() = user_id);

drop trigger if exists trg_video_projects_updated_at on public.video_projects;
create trigger trg_video_projects_updated_at
  before update on public.video_projects
  for each row execute procedure public.touch_updated_at();

-- 3. Backfill existing video_requests into video_projects idempotently (no duplicate projects)
insert into public.video_projects (
  user_id,
  request_id,
  title,
  prompt,
  style,
  duration_seconds,
  aspect_ratio,
  estimated_credits,
  status,
  provider_required,
  error_message,
  created_at,
  updated_at
)
select
  r.user_id,
  r.id,
  r.title,
  r.prompt,
  r.style,
  r.duration_seconds,
  r.aspect_ratio,
  r.estimated_credits,
  r.status,
  r.provider_required,
  r.error_message,
  r.created_at,
  coalesce(r.updated_at, r.created_at)
from public.video_requests r
where r.user_id is not null
  and not exists (
    select 1
    from public.video_projects p
    where p.request_id = r.id or p.id = r.id
  );

-- 4. Refresh PostgREST schema cache
notify pgrst, 'reload schema';
