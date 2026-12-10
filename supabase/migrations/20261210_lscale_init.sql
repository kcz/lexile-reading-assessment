-- L-Scale Reading Assessment schema (PostgreSQL + RLS)
-- Safe to run on either a dedicated Supabase project or alongside existing apps.

create table if not exists public.lscale_sessions (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  starting_tier text not null,
  status text not null check (status in ('in_progress', 'completed')),
  state jsonb not null,
  report jsonb,
  reader_lexile integer,
  sem_lexile integer,
  total_items integer not null default 0,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists idx_lscale_sessions_user_completed
  on public.lscale_sessions (user_id, completed_at desc, started_at desc);

grant select, insert, update, delete on table public.lscale_sessions to authenticated;

alter table public.lscale_sessions enable row level security;

drop policy if exists "lscale_sessions_select_own" on public.lscale_sessions;
create policy "lscale_sessions_select_own"
  on public.lscale_sessions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "lscale_sessions_insert_own" on public.lscale_sessions;
create policy "lscale_sessions_insert_own"
  on public.lscale_sessions
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "lscale_sessions_update_own" on public.lscale_sessions;
create policy "lscale_sessions_update_own"
  on public.lscale_sessions
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "lscale_sessions_delete_own" on public.lscale_sessions;
create policy "lscale_sessions_delete_own"
  on public.lscale_sessions
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
