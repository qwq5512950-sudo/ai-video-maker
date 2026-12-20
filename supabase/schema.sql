-- AI Video Maker — Phase 2 Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Run this SQL in your Supabase SQL Editor when connecting a live Supabase project.

create extension if not exists "pgcrypto";

-- 1. User Profiles & Credit Balances
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  plan_id text not null default 'starter' check (plan_id in ('starter', 'creator', 'studio')),
  credits_balance integer not null default 120 check (credits_balance >= 0),
  credits_monthly_allowance integer not null default 120,
  preferred_language text not null default 'ar' check (preferred_language in ('ar', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists updated_at timestamptz not null default now();
alter table public.profiles enable row level security;

grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

-- Intentionally do not create a client UPDATE policy for profiles.
-- Plan changes and credit balances must only be changed by trusted server-side
-- payment/webhook or administrative code, never by a browser using the anon key.
drop policy if exists "Users can update their own profile" on public.profiles;

-- 2. AI Video Projects & Requests (User-Scoped via RLS)
create table if not exists public.video_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null default 'Untitled Video Request',
  prompt text not null default '',
  style text not null default 'cinematic',
  duration_seconds integer not null default 10,
  aspect_ratio text not null default '16:9',
  estimated_credits integer not null default 25,
  status text not null default 'saved',
  provider_required boolean not null default true,
  error_message text,
  provider_name text,
  provider_job_id text,
  output_video_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Idempotent column upgrades for existing/outdated tables (preserves all existing rows)
alter table public.video_requests add column if not exists id uuid default gen_random_uuid();
alter table public.video_requests add column if not exists user_id uuid default auth.uid();
alter table public.video_requests add column if not exists title text;
alter table public.video_requests add column if not exists prompt text;
alter table public.video_requests add column if not exists style text;
alter table public.video_requests add column if not exists duration_seconds integer;
alter table public.video_requests add column if not exists aspect_ratio text;
alter table public.video_requests add column if not exists estimated_credits integer;
alter table public.video_requests add column if not exists status text;
alter table public.video_requests add column if not exists provider_required boolean;
alter table public.video_requests add column if not exists error_message text;
alter table public.video_requests add column if not exists provider_name text;
alter table public.video_requests add column if not exists provider_job_id text;
alter table public.video_requests add column if not exists output_video_url text;
alter table public.video_requests add column if not exists created_at timestamptz;
alter table public.video_requests add column if not exists updated_at timestamptz;

update public.video_requests
set
  prompt = coalesce(prompt, ''),
  title = coalesce(
    nullif(btrim(title), ''),
    case
      when length(btrim(coalesce(prompt, ''))) > 48
        then left(btrim(prompt), 48) || '...'
      when length(btrim(coalesce(prompt, ''))) > 0
        then btrim(prompt)
      else 'Untitled Video Request'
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

alter table public.video_requests alter column id set default gen_random_uuid();
alter table public.video_requests alter column user_id set default auth.uid();
alter table public.video_requests alter column title set default 'Untitled Video Request';
alter table public.video_requests alter column title set not null;
alter table public.video_requests alter column prompt set default '';
alter table public.video_requests alter column prompt set not null;
alter table public.video_requests alter column style set default 'cinematic';
alter table public.video_requests alter column style set not null;
alter table public.video_requests alter column duration_seconds set default 10;
alter table public.video_requests alter column duration_seconds set not null;
alter table public.video_requests alter column aspect_ratio set default '16:9';
alter table public.video_requests alter column aspect_ratio set not null;
alter table public.video_requests alter column estimated_credits set default 25;
alter table public.video_requests alter column estimated_credits set not null;
alter table public.video_requests alter column status set default 'saved';
alter table public.video_requests alter column status set not null;
alter table public.video_requests alter column provider_required set default true;
alter table public.video_requests alter column provider_required set not null;
alter table public.video_requests alter column created_at set default now();
alter table public.video_requests alter column created_at set not null;
alter table public.video_requests alter column updated_at set default now();
alter table public.video_requests alter column updated_at set not null;

do $$
declare
  c record;
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.video_requests'::regclass
      and contype = 'p'
  ) then
    alter table public.video_requests add primary key (id);
  end if;

  if not exists (
    select 1 from public.video_requests where user_id is null
  ) then
    alter table public.video_requests alter column user_id set not null;
  end if;

  if not exists (
    select 1
    from pg_constraint con
    join pg_attribute att
      on att.attrelid = con.conrelid
     and att.attnum = any(con.conkey)
    where con.conrelid = 'public.video_requests'::regclass
      and con.contype = 'f'
      and att.attname = 'user_id'
  ) then
    alter table public.video_requests
      add constraint video_requests_user_id_fkey
      foreign key (user_id) references auth.users (id) on delete cascade not valid;
  end if;

  for c in
    select distinct con.conname
    from pg_constraint con
    join pg_attribute att
      on att.attrelid = con.conrelid
     and att.attnum = any(con.conkey)
    where con.conrelid = 'public.video_requests'::regclass
      and con.contype = 'c'
      and att.attname in ('status', 'duration_seconds', 'aspect_ratio', 'estimated_credits')
  loop
    execute format('alter table public.video_requests drop constraint if exists %I', c.conname);
  end loop;
end
$$;

alter table public.video_requests
  add constraint video_requests_duration_seconds_check
  check (duration_seconds in (3, 5, 10, 15, 30)) not valid;

alter table public.video_requests
  add constraint video_requests_aspect_ratio_check
  check (aspect_ratio in ('9:16', '16:9', '1:1')) not valid;

alter table public.video_requests
  add constraint video_requests_estimated_credits_check
  check (estimated_credits > 0) not valid;

alter table public.video_requests
  add constraint video_requests_status_check
  check (status in ('saved', 'processing', 'completed', 'failed', 'awaiting_provider', 'draft')) not valid;

create index if not exists idx_video_requests_user_created
  on public.video_requests (user_id, created_at desc);

alter table public.video_requests enable row level security;

grant select, insert, update, delete on public.video_requests to authenticated;

drop policy if exists "Users can view their own video requests" on public.video_requests;
create policy "Users can view their own video requests"
  on public.video_requests for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own video requests" on public.video_requests;
create policy "Users can insert their own video requests"
  on public.video_requests for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own video requests" on public.video_requests;
create policy "Users can update their own video requests"
  on public.video_requests for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own video requests" on public.video_requests;
create policy "Users can delete their own video requests"
  on public.video_requests for delete
  to authenticated
  using (auth.uid() = user_id);

-- 3. Automatic updated_at maintenance for video_requests
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_video_requests_updated_at on public.video_requests;
create trigger trg_video_requests_updated_at
  before update on public.video_requests
  for each row execute procedure public.touch_updated_at();

-- 4. User Video Projects (Connected to video_requests, User-Scoped via RLS)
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
  provider_name text,
  provider_job_id text,
  output_video_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.video_projects add column if not exists request_id uuid references public.video_requests (id) on delete set null;
alter table public.video_projects add column if not exists updated_at timestamptz not null default now();

do $$
declare
  c record;
begin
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
  check (duration_seconds in (3, 5, 10, 15, 30)) not valid;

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

alter table public.video_projects enable row level security;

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

-- 5. Automatic Profile Provisioning on Auth Signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, preferred_language)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email,
    case when new.raw_user_meta_data ->> 'preferred_language' = 'en' then 'en' else 'ar' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

notify pgrst, 'reload schema';
