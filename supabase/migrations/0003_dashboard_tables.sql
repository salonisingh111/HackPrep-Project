-- HackPrep Notifications & Activity Logs
-- Supports complete Notification Center actions, deduplication, unread indexes, and strict per-user RLS.

alter table if exists public.projects
  add column if not exists status text not null default 'Planning'
    check (status in ('Planning', 'Team Formation', 'Development', 'Submission Ready', 'Completed')),
  add column if not exists deadline timestamptz;

alter table if exists public.workspaces
  add column if not exists project_id uuid references public.projects (id) on delete set null;

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_profiles (user_id) on delete cascade,
  type text not null default 'system',
  title text not null,
  message text not null default '',
  category text not null default 'workspace',
  href text not null default '/dashboard',
  related_entity_type text,
  related_entity_id text,
  is_read boolean not null default false,
  read_at timestamptz,
  dedupe_key text,
  created_at timestamptz not null default now()
);

alter table if exists public.notifications
  add column if not exists type text not null default 'system',
  add column if not exists message text not null default '',
  add column if not exists related_entity_type text,
  add column if not exists related_entity_id text,
  add column if not exists read_at timestamptz,
  add column if not exists dedupe_key text;

create index if not exists notifications_user_created_idx
  on public.notifications (user_id, created_at desc);

create index if not exists notifications_user_unread_idx
  on public.notifications (user_id, is_read, created_at desc)
  where is_read = false;

create unique index if not exists notifications_user_dedupe_idx
  on public.notifications (user_id, dedupe_key)
  where dedupe_key is not null;

alter table public.notifications enable row level security;

drop policy if exists "Users view their own notifications" on public.notifications;
create policy "Users view their own notifications"
  on public.notifications for select to authenticated using (auth.uid()::text = user_id);

drop policy if exists "Users mark their own notifications read" on public.notifications;
create policy "Users mark their own notifications read"
  on public.notifications for update to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

drop policy if exists "Users delete their own notifications" on public.notifications;
create policy "Users delete their own notifications"
  on public.notifications for delete to authenticated using (auth.uid()::text = user_id);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  actor_id text not null references public.user_profiles (user_id) on delete cascade,
  project_id uuid references public.projects (id) on delete cascade,
  team_id uuid references public.teams (id) on delete cascade,
  description text not null,
  context_label text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists activities_created_idx on public.activities (created_at desc);

alter table public.activities enable row level security;

drop policy if exists "Project and team members read activities" on public.activities;
create policy "Project and team members read activities"
  on public.activities for select to authenticated
  using (
    auth.uid()::text = actor_id
    or exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()::text)
    or exists (select 1 from public.team_members tm where tm.team_id = activities.team_id and tm.user_id = auth.uid()::text)
  );
