-- HackPrep Complete Persistence Extensions: Team Join Requests, Workspace Docs/Checklist, Resource Bookmarks & Realtime

-- 1. Team Join Requests
create table if not exists public.team_join_requests (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  requester_id text not null references public.user_profiles (user_id) on delete cascade,
  message text not null default '',
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (team_id, requester_id)
);

create index if not exists team_join_requests_team_status_idx
  on public.team_join_requests (team_id, status, created_at desc);

alter table public.team_join_requests enable row level security;

drop policy if exists "Requester and team owner view join requests" on public.team_join_requests;
create policy "Requester and team owner view join requests"
  on public.team_join_requests for select to authenticated
  using (
    auth.uid()::text = requester_id
    or exists (select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()::text)
  );

drop policy if exists "Users create own join requests" on public.team_join_requests;
create policy "Users create own join requests"
  on public.team_join_requests for insert to authenticated
  with check (auth.uid()::text = requester_id);

drop policy if exists "Team owners update join request status" on public.team_join_requests;
create policy "Team owners update join request status"
  on public.team_join_requests for update to authenticated
  using (exists (select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()::text))
  with check (exists (select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()::text));

-- 2. Extend Workspaces for Documentation & Submission Checklist
alter table if exists public.workspaces
  add column if not exists documentation text not null default '',
  add column if not exists submission_checklist jsonb not null default '[]'::jsonb;

-- 3. Resource Bookmarks (per user)
create table if not exists public.resource_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_profiles (user_id) on delete cascade,
  resource_id uuid references public.public_resources (id) on delete cascade,
  resource_key text not null,
  title text not null,
  category text not null default 'General',
  url text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, resource_key)
);

create index if not exists resource_bookmarks_user_created_idx
  on public.resource_bookmarks (user_id, created_at desc);

alter table public.resource_bookmarks enable row level security;

drop policy if exists "Users manage own resource bookmarks" on public.resource_bookmarks;
create policy "Users manage own resource bookmarks"
  on public.resource_bookmarks for all to authenticated
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

-- 4. Enable Supabase Realtime for notifications (ignore cleanly if publication missing or already added)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.notifications;
    exception when duplicate_object then
      null;
    end;
  end if;
end $$;
