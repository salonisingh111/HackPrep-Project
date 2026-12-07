-- HackPrep Dashboard Extensions (Apply after 0001_initial_schema.sql and 0002_saved_ideas.sql)
-- Adds project lifecycle status, deadlines, user notifications, and team/project activity logs.

alter table if exists public.projects
  add column if not exists status text not null default 'Planning'
    check (status in ('Planning', 'Team Formation', 'Development', 'Submission Ready', 'Completed')),
  add column if not exists deadline timestamptz;

alter table if exists public.workspaces
  add column if not exists project_id uuid references public.projects (id) on delete set null;

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  category text not null default 'workspace',
  href text not null default '/dashboard',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_created_idx
  on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

create policy "Users view their own notifications"
  on public.notifications for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users mark their own notifications read"
  on public.notifications for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles (id) on delete cascade,
  project_id uuid references public.projects (id) on delete cascade,
  team_id uuid references public.teams (id) on delete cascade,
  description text not null,
  context_label text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists activities_created_idx
  on public.activities (created_at desc);

alter table public.activities enable row level security;

create policy "Project and team members read activities"
  on public.activities for select
  to authenticated
  using (
    auth.uid() = actor_id
    or exists (
      select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()
    )
    or exists (
      select 1 from public.team_members tm where tm.team_id = activities.team_id and tm.user_id = auth.uid()
    )
  );
