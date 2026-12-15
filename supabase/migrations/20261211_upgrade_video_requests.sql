-- ============================================================================
-- AI Video Maker — Safe Idempotent Migration for public.video_requests
-- Target: Supabase PostgreSQL (Supabase SQL Editor)
-- Purpose: Upgrade outdated public.video_requests schema without data loss.
-- ============================================================================

begin;

create extension if not exists "pgcrypto";

-- 1. Ensure table exists (safe on fresh projects; skipped if already exists)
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
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Add any missing columns safely (nullable first to protect existing rows)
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
alter table public.video_requests add column if not exists created_at timestamptz;
alter table public.video_requests add column if not exists updated_at timestamptz;

-- 3. Backfill missing or null values while preserving all existing projects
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

-- 4. Set defaults and NOT NULL constraints safely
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

-- 5. Ensure PK, user_id FK, and updated CHECK constraints safely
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
  check (duration_seconds in (5, 10, 15, 30)) not valid;

alter table public.video_requests
  add constraint video_requests_aspect_ratio_check
  check (aspect_ratio in ('9:16', '16:9', '1:1')) not valid;

alter table public.video_requests
  add constraint video_requests_estimated_credits_check
  check (estimated_credits > 0) not valid;

alter table public.video_requests
  add constraint video_requests_status_check
  check (status in ('saved', 'processing', 'completed', 'failed', 'awaiting_provider', 'draft')) not valid;

-- 6. Index for user-scoped queries
create index if not exists idx_video_requests_user_created
  on public.video_requests (user_id, created_at desc);

-- 7. Row Level Security (RLS) & Grants for authenticated users
alter table public.video_requests enable row level security;

grant usage on schema public to authenticated;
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

-- 8. Maintain updated_at automatically on updates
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

commit;

-- 9. Reload PostgREST schema cache so API picks up new columns immediately
notify pgrst, 'reload schema';
