-- HackPrep Initial PostgreSQL Schema & Row Level Security (RLS) Policies
-- Enforces public read-only access for Resource Hub / Hackathon Archive
-- and strict authenticated user / team ownership for personal and collaborative data.

create extension if not exists "pgcrypto";

-- 1. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  skills text[] not null default '{}',
  bio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Authenticated users can view profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. Public Developer Resources (Read-Only for Public Visitors)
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

create policy "Public read-only access to verified resources"
  on public.public_resources for select
  to anon, authenticated
  using (is_verified = true);

-- 3. Hackathon Winners Archive (Public Read-Only for Verified Records)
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

create policy "Public read-only access to verified hackathon winners"
  on public.hackathon_winners for select
  to anon, authenticated
  using (is_verified = true);

-- 4. Saved & Generated Projects (Private to Owner)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  idea_summary text not null,
  blueprint jsonb not null default '{}'::jsonb,
  tech_stack text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;

create policy "Users manage only their own projects"
  on public.projects for all
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- 5. Teams, Members, and Invitations
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.team_members (
  team_id uuid not null references public.teams (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (team_id, user_id)
);

create table if not exists public.team_invitations (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.team_invitations enable row level security;

create policy "Authenticated users can browse teams"
  on public.teams for select
  to authenticated
  using (true);

create policy "Authenticated users can create teams"
  on public.teams for insert
  to authenticated
  with check (auth.uid() = owner_id);

create policy "Team owners can update or delete teams"
  on public.teams for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Team owners can delete teams"
  on public.teams for delete
  to authenticated
  using (auth.uid() = owner_id);

create policy "Team members can view membership"
  on public.team_members for select
  to authenticated
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()
    )
  );

create policy "Team owners or users can join/manage membership"
  on public.team_members for insert
  to authenticated
  with check (
    auth.uid() = user_id
    or exists (
      select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()
    )
  );

create policy "Invitation participants can read invitations"
  on public.team_invitations for select
  to authenticated
  using (auth.uid() = sender_id or auth.uid() = recipient_id);

create policy "Authenticated senders can create invitations"
  on public.team_invitations for insert
  to authenticated
  with check (auth.uid() = sender_id);

create policy "Recipients can update invitation status"
  on public.team_invitations for update
  to authenticated
  using (auth.uid() = recipient_id)
  with check (auth.uid() = recipient_id);

-- 6. Project Workspaces, Tasks, and Milestones
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  team_id uuid references public.teams (id) on delete set null,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  assignee_id uuid references public.profiles (id) on delete set null,
  title text not null,
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'completed')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  due_at timestamptz,
  created_at timestamptz not null default now()
);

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

create policy "Workspace owners and team members access workspaces"
  on public.workspaces for all
  to authenticated
  using (
    auth.uid() = owner_id
    or (
      team_id is not null and exists (
        select 1 from public.team_members tm where tm.team_id = workspaces.team_id and tm.user_id = auth.uid()
      )
    )
  )
  with check (auth.uid() = owner_id);

create policy "Workspace participants access tasks"
  on public.tasks for all
  to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = tasks.workspace_id
        and (
          w.owner_id = auth.uid()
          or (w.team_id is not null and exists (
            select 1 from public.team_members tm where tm.team_id = w.team_id and tm.user_id = auth.uid()
          ))
        )
    )
  )
  with check (
    exists (
      select 1 from public.workspaces w where w.id = tasks.workspace_id and w.owner_id = auth.uid()
    )
  );

create policy "Workspace participants access milestones"
  on public.milestones for all
  to authenticated
  using (
    exists (
      select 1 from public.workspaces w
      where w.id = milestones.workspace_id
        and (
          w.owner_id = auth.uid()
          or (w.team_id is not null and exists (
            select 1 from public.team_members tm where tm.team_id = w.team_id and tm.user_id = auth.uid()
          ))
        )
    )
  )
  with check (
    exists (
      select 1 from public.workspaces w where w.id = milestones.workspace_id and w.owner_id = auth.uid()
    )
  );
