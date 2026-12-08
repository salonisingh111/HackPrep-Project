-- HackPrep Core PostgreSQL Schema & Row Level Security (RLS) Policies
-- Supports both login_database text/integer user IDs and Supabase Auth UUIDs (stored as text).
-- Safe & idempotent: does not drop or overwrite existing tables or user data.

create extension if not exists "pgcrypto";

-- 0. Canonical User Identity Anchor (compatible with 0004_profile_and_hackathons.sql)
create table if not exists public.user_profiles (
  user_id text primary key,
  full_name text not null default '',
  username text not null default '',
  email text not null default '',
  is_email_verified boolean not null default false,
  headline text not null default '',
  bio text not null default '',
  location text not null default '',
  avatar_url text not null default '',
  portfolio_url text not null default '',
  github_url text not null default '',
  linkedin_url text not null default '',
  is_public boolean not null default true,
  allow_discovery boolean not null default true,
  show_skills boolean not null default true,
  show_achievements boolean not null default true,
  show_collaboration_availability boolean not null default true,
  is_open_to_collaboration boolean not null default true,
  experience_level text not null default '',
  previous_projects text not null default '',
  previous_hackathons text not null default '',
  relevant_achievements text not null default '',
  college text not null default '',
  degree text not null default '',
  graduation_year text not null default '',
  preferred_roles text[] not null default '{}',
  preferred_team_size text not null default '',
  preferred_technologies text[] not null default '{}',
  preferred_domains text[] not null default '{}',
  availability text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 1. Public Developer Resources (Read-Only for Public Visitors)
create table if not exists public.public_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  description text not null,
  url text not null,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.public_resources enable row level security;

drop policy if exists "Public read-only access to verified resources" on public.public_resources;
create policy "Public read-only access to verified resources"
  on public.public_resources for select
  to anon, authenticated
  using (is_verified = true);

-- 2. Hackathon Winners Archive (Public Read-Only for Verified Records)
create table if not exists public.hackathon_winners (
  id uuid primary key default gen_random_uuid(),
  hackathon_name text not null,
  year integer not null,
  project_name text not null,
  problem_statement text not null,
  description text not null,
  tech_stack text[] not null default '{}',
  source_url text,
  repo_or_demo_url text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.hackathon_winners enable row level security;

drop policy if exists "Public read-only access to verified hackathon winners" on public.hackathon_winners;
create policy "Public read-only access to verified hackathon winners"
  on public.hackathon_winners for select
  to anon, authenticated
  using (is_verified = true);

-- 3. Saved & Generated Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null references public.user_profiles (user_id) on delete cascade,
  title text not null,
  idea_summary text not null default '',
  blueprint jsonb not null default '{}'::jsonb,
  tech_stack text[] not null default '{}',
  status text not null default 'Planning'
    check (status in ('Planning', 'Team Formation', 'Development', 'Submission Ready', 'Completed')),
  deadline timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_owner_updated_idx
  on public.projects (owner_id, updated_at desc);

alter table public.projects enable row level security;

drop policy if exists "Users manage only their own projects" on public.projects;
create policy "Users manage only their own projects"
  on public.projects for all
  to authenticated
  using (auth.uid()::text = owner_id)
  with check (auth.uid()::text = owner_id);

-- 4. Teams, Members, and Invitations
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  owner_id text not null references public.user_profiles (user_id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists teams_owner_idx on public.teams (owner_id);

create table if not exists public.team_members (
  team_id uuid not null references public.teams (id) on delete cascade,
  user_id text not null references public.user_profiles (user_id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (team_id, user_id)
);

create index if not exists team_members_user_idx on public.team_members (user_id);

create table if not exists public.team_invitations (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  sender_id text not null references public.user_profiles (user_id) on delete cascade,
  recipient_id text not null references public.user_profiles (user_id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

create index if not exists team_invitations_recipient_idx
  on public.team_invitations (recipient_id, status, created_at desc);

alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.team_invitations enable row level security;

drop policy if exists "Authenticated users can browse teams" on public.teams;
create policy "Authenticated users can browse teams"
  on public.teams for select to authenticated using (true);

drop policy if exists "Authenticated users can create teams" on public.teams;
create policy "Authenticated users can create teams"
  on public.teams for insert to authenticated with check (auth.uid()::text = owner_id);

drop policy if exists "Team owners can update or delete teams" on public.teams;
create policy "Team owners can update or delete teams"
  on public.teams for update to authenticated
  using (auth.uid()::text = owner_id) with check (auth.uid()::text = owner_id);

drop policy if exists "Team owners can delete teams" on public.teams;
create policy "Team owners can delete teams"
  on public.teams for delete to authenticated using (auth.uid()::text = owner_id);

drop policy if exists "Team members can view membership" on public.team_members;
create policy "Team members can view membership"
  on public.team_members for select to authenticated
  using (
    auth.uid()::text = user_id
    or exists (select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()::text)
  );

drop policy if exists "Team owners or users can join/manage membership" on public.team_members;
create policy "Team owners or users can join/manage membership"
  on public.team_members for insert to authenticated
  with check (
    auth.uid()::text = user_id
    or exists (select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()::text)
  );

drop policy if exists "Team owners can remove members or users leave" on public.team_members;
create policy "Team owners can remove members or users leave"
  on public.team_members for delete to authenticated
  using (
    auth.uid()::text = user_id
    or exists (select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()::text)
  );

drop policy if exists "Invitation participants can read invitations" on public.team_invitations;
create policy "Invitation participants can read invitations"
  on public.team_invitations for select to authenticated
  using (auth.uid()::text = sender_id or auth.uid()::text = recipient_id);

drop policy if exists "Authenticated senders can create invitations" on public.team_invitations;
create policy "Authenticated senders can create invitations"
  on public.team_invitations for insert to authenticated
  with check (auth.uid()::text = sender_id);

drop policy if exists "Recipients can update invitation status" on public.team_invitations;
create policy "Recipients can update invitation status"
  on public.team_invitations for update to authenticated
  using (auth.uid()::text = recipient_id) with check (auth.uid()::text = recipient_id);

-- 5. Project Workspaces, Tasks, and Milestones
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null references public.user_profiles (user_id) on delete cascade,
  team_id uuid references public.teams (id) on delete set null,
  project_id uuid references public.projects (id) on delete set null,
  name text not null,
  documentation text not null default '',
  submission_checklist jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  assignee_id text references public.user_profiles (user_id) on delete set null,
  title text not null,
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'completed')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  due_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists tasks_assignee_due_idx on public.tasks (assignee_id, due_at);

create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  title text not null,
  is_completed boolean not null default false,
  target_date timestamptz,
  created_at timestamptz not null default now()
);

alter table public.workspaces enable row level security;
alter table public.tasks enable row level security;
alter table public.milestones enable row level security;

drop policy if exists "Workspace owners and team members access workspaces" on public.workspaces;
create policy "Workspace owners and team members access workspaces"
  on public.workspaces for all to authenticated
  using (
    auth.uid()::text = owner_id
    or (team_id is not null and exists (
      select 1 from public.team_members tm where tm.team_id = workspaces.team_id and tm.user_id = auth.uid()::text
    ))
  )
  with check (auth.uid()::text = owner_id);

drop policy if exists "Workspace participants access tasks" on public.tasks;
create policy "Workspace participants access tasks"
  on public.tasks for all to authenticated
  using (
    exists (
      select 1 from public.workspaces w where w.id = tasks.workspace_id
        and (w.owner_id = auth.uid()::text or (w.team_id is not null and exists (
          select 1 from public.team_members tm where tm.team_id = w.team_id and tm.user_id = auth.uid()::text
        )))
    )
  )
  with check (
    exists (
      select 1 from public.workspaces w where w.id = tasks.workspace_id
        and (w.owner_id = auth.uid()::text or (w.team_id is not null and exists (
          select 1 from public.team_members tm where tm.team_id = w.team_id and tm.user_id = auth.uid()::text
        )))
    )
  );

drop policy if exists "Workspace participants access milestones" on public.milestones;
create policy "Workspace participants access milestones"
  on public.milestones for all to authenticated
  using (
    exists (
      select 1 from public.workspaces w where w.id = milestones.workspace_id
        and (w.owner_id = auth.uid()::text or (w.team_id is not null and exists (
          select 1 from public.team_members tm where tm.team_id = w.team_id and tm.user_id = auth.uid()::text
        )))
    )
  )
  with check (
    exists (select 1 from public.workspaces w where w.id = milestones.workspace_id and w.owner_id = auth.uid()::text)
  );
