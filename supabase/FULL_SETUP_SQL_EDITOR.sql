-- HackPrep Complete Non-Destructive Database Setup (Migrations 0001-0013)
-- Idempotent migration: preserves all existing tables, login_database, auth, and user rows.
-- Safe and idempotent: run once in Supabase SQL Editor.

-- >>> SOURCE: supabase/migrations/0001_initial_schema.sql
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

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'public_resources' and policyname = 'Public read-only access to verified resources') then
    create policy "Public read-only access to verified resources"
  on public.public_resources for select
  to anon, authenticated
  using (is_verified = true);
  end if;
end $$;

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

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'hackathon_winners' and policyname = 'Public read-only access to verified hackathon winners') then
    create policy "Public read-only access to verified hackathon winners"
  on public.hackathon_winners for select
  to anon, authenticated
  using (is_verified = true);
  end if;
end $$;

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

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'projects' and policyname = 'Users manage only their own projects') then
    create policy "Users manage only their own projects"
  on public.projects for all
  to authenticated
  using (auth.uid()::text = owner_id)
  with check (auth.uid()::text = owner_id);
  end if;
end $$;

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

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'teams' and policyname = 'Authenticated users can browse teams') then
    create policy "Authenticated users can browse teams"
  on public.teams for select to authenticated using (true);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'teams' and policyname = 'Authenticated users can create teams') then
    create policy "Authenticated users can create teams"
  on public.teams for insert to authenticated with check (auth.uid()::text = owner_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'teams' and policyname = 'Team owners can update or delete teams') then
    create policy "Team owners can update or delete teams"
  on public.teams for update to authenticated
  using (auth.uid()::text = owner_id) with check (auth.uid()::text = owner_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'teams' and policyname = 'Team owners can delete teams') then
    create policy "Team owners can delete teams"
  on public.teams for delete to authenticated using (auth.uid()::text = owner_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'team_members' and policyname = 'Team members can view membership') then
    create policy "Team members can view membership"
  on public.team_members for select to authenticated
  using (
    auth.uid()::text = user_id
    or exists (select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()::text)
  );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'team_members' and policyname = 'Team owners or users can join/manage membership') then
    create policy "Team owners or users can join/manage membership"
  on public.team_members for insert to authenticated
  with check (
    auth.uid()::text = user_id
    or exists (select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()::text)
  );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'team_members' and policyname = 'Team owners can remove members or users leave') then
    create policy "Team owners can remove members or users leave"
  on public.team_members for delete to authenticated
  using (
    auth.uid()::text = user_id
    or exists (select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()::text)
  );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'team_invitations' and policyname = 'Invitation participants can read invitations') then
    create policy "Invitation participants can read invitations"
  on public.team_invitations for select to authenticated
  using (auth.uid()::text = sender_id or auth.uid()::text = recipient_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'team_invitations' and policyname = 'Authenticated senders can create invitations') then
    create policy "Authenticated senders can create invitations"
  on public.team_invitations for insert to authenticated
  with check (auth.uid()::text = sender_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'team_invitations' and policyname = 'Recipients can update invitation status') then
    create policy "Recipients can update invitation status"
  on public.team_invitations for update to authenticated
  using (auth.uid()::text = recipient_id) with check (auth.uid()::text = recipient_id);
  end if;
end $$;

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

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'workspaces' and policyname = 'Workspace owners and team members access workspaces') then
    create policy "Workspace owners and team members access workspaces"
  on public.workspaces for all to authenticated
  using (
    auth.uid()::text = owner_id
    or (team_id is not null and exists (
      select 1 from public.team_members tm where tm.team_id = workspaces.team_id and tm.user_id = auth.uid()::text
    ))
  )
  with check (auth.uid()::text = owner_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'tasks' and policyname = 'Workspace participants access tasks') then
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
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'milestones' and policyname = 'Workspace participants access milestones') then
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
  end if;
end $$;

-- >>> SOURCE: supabase/migrations/0002_saved_ideas.sql
-- HackPrep AI Idea Generator: Saved Ideas Table & Auth Profile Trigger
-- Supports both login_database text IDs and Supabase Auth UUIDs.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.user_profiles (user_id, email, full_name)
  values (
    new.id::text,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_trigger t
    join pg_class c on c.oid = t.tgrelid
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'auth' and c.relname = 'users' and t.tgname = 'on_auth_user_created' and not t.tgisinternal
  ) then
    create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
  end if;
end $$;

create table if not exists public.saved_ideas (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_profiles (user_id) on delete cascade,
  title text not null,
  tagline text not null,
  problem_statement text not null,
  proposed_solution text not null,
  description text not null,
  target_users text not null,
  why_useful text not null default '',
  features text[] not null default '{}',
  tech_stack text[] not null default '{}',
  required_skills text[] not null default '{}',
  difficulty text not null,
  estimated_scope text not null default '',
  mvp text not null,
  technical_challenges text[] not null default '{}',
  future_improvements text[] not null default '{}',
  requirements jsonb not null default '{}'::jsonb,
  analysis jsonb not null default '{}'::jsonb,
  blueprint jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table if exists public.saved_ideas
  add column if not exists analysis jsonb not null default '{}'::jsonb,
  add column if not exists blueprint jsonb not null default '{}'::jsonb;

create index if not exists saved_ideas_user_id_created_idx
  on public.saved_ideas (user_id, created_at desc);

alter table public.saved_ideas enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'saved_ideas' and policyname = 'Users select only their own saved ideas') then
    create policy "Users select only their own saved ideas"
  on public.saved_ideas for select to authenticated using (auth.uid()::text = user_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'saved_ideas' and policyname = 'Users insert only their own saved ideas') then
    create policy "Users insert only their own saved ideas"
  on public.saved_ideas for insert to authenticated with check (auth.uid()::text = user_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'saved_ideas' and policyname = 'Users update only their own saved ideas') then
    create policy "Users update only their own saved ideas"
  on public.saved_ideas for update to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'saved_ideas' and policyname = 'Users delete only their own saved ideas') then
    create policy "Users delete only their own saved ideas"
  on public.saved_ideas for delete to authenticated using (auth.uid()::text = user_id);
  end if;
end $$;

-- >>> SOURCE: supabase/migrations/0003_dashboard_tables.sql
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

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'notifications' and policyname = 'Users view their own notifications') then
    create policy "Users view their own notifications"
  on public.notifications for select to authenticated using (auth.uid()::text = user_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'notifications' and policyname = 'Users mark their own notifications read') then
    create policy "Users mark their own notifications read"
  on public.notifications for update to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'notifications' and policyname = 'Users delete their own notifications') then
    create policy "Users delete their own notifications"
  on public.notifications for delete to authenticated using (auth.uid()::text = user_id);
  end if;
end $$;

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

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'activities' and policyname = 'Project and team members read activities') then
    create policy "Project and team members read activities"
  on public.activities for select to authenticated
  using (
    auth.uid()::text = actor_id
    or exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()::text)
    or exists (select 1 from public.team_members tm where tm.team_id = activities.team_id and tm.user_id = auth.uid()::text)
  );
  end if;
end $$;

-- >>> SOURCE: supabase/migrations/0004_profile_and_hackathons.sql
-- HackPrep My Profile & Hackathon Journey Schema
-- Idempotent migration compatible with both login_database text IDs and Supabase Auth UUIDs.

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

create table if not exists public.user_skills (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_profiles (user_id) on delete cascade,
  name text not null,
  category text not null check (category in ('language', 'framework', 'tool')),
  level text not null check (level in ('Beginner', 'Intermediate', 'Advanced')),
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.user_interests (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_profiles (user_id) on delete cascade,
  domain text not null,
  created_at timestamptz not null default now(),
  unique (user_id, domain)
);

create table if not exists public.hackathon_participations (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_profiles (user_id) on delete cascade,
  hackathon_name text not null,
  organizer text not null default '',
  year integer not null,
  mode text not null check (mode in ('Online', 'Offline', 'Hybrid')),
  domain text not null default '',
  team_name text not null default '',
  participation_status text not null default 'Completed',
  project_name text not null default '',
  achievement text not null default 'Participated without an award',
  created_at timestamptz not null default now(),
  unique (user_id, hackathon_name, year)
);

create table if not exists public.hackathon_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_profiles (user_id) on delete cascade,
  hackathon_name text not null,
  position text not null check (
    position in (
      '1st Place',
      '2nd Place',
      '3rd Place',
      'Finalist',
      'Special Award',
      'Other Recognition',
      'Participated without an award'
    )
  ),
  year integer not null,
  project_name text not null default '',
  description text not null default '',
  proof_url text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.hackathon_preparations (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_profiles (user_id) on delete cascade,
  hackathon_name text not null,
  organizer text not null default '',
  event_date text not null default '',
  domain text not null default '',
  preparation_status text not null check (
    preparation_status in (
      'Researching',
      'Idea Selection',
      'Team Formation',
      'Project Development',
      'Final Preparation'
    )
  ),
  team_status text not null default '',
  project_idea_status text not null default '',
  official_url text not null default '',
  workspace_project_id text not null default '',
  created_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;
alter table public.user_skills enable row level security;
alter table public.user_interests enable row level security;
alter table public.hackathon_participations enable row level security;
alter table public.hackathon_achievements enable row level security;
alter table public.hackathon_preparations enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'user_profiles' and policyname = 'Users manage own user_profiles') then
    create policy "Users manage own user_profiles"
  on public.user_profiles for all to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'user_skills' and policyname = 'Users manage own user_skills') then
    create policy "Users manage own user_skills"
  on public.user_skills for all to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'user_interests' and policyname = 'Users manage own user_interests') then
    create policy "Users manage own user_interests"
  on public.user_interests for all to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'hackathon_participations' and policyname = 'Users manage own hackathon_participations') then
    create policy "Users manage own hackathon_participations"
  on public.hackathon_participations for all to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'hackathon_achievements' and policyname = 'Users manage own hackathon_achievements') then
    create policy "Users manage own hackathon_achievements"
  on public.hackathon_achievements for all to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'hackathon_preparations' and policyname = 'Users manage own hackathon_preparations') then
    create policy "Users manage own hackathon_preparations"
  on public.hackathon_preparations for all to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);
  end if;
end $$;

-- Public avatar storage bucket (run once)
insert into storage.buckets (id, name, public)
values ('profile-avatars', 'profile-avatars', true)
on conflict (id) do nothing;

-- >>> SOURCE: supabase/migrations/0005_user_settings_and_privacy.sql
-- HackPrep Settings & Granular Privacy Schema
-- Idempotent migration compatible with both login_database text IDs and Supabase Auth UUIDs.

create table if not exists public.user_settings (
  user_id text primary key references public.user_profiles (user_id) on delete cascade,
  theme text not null default 'dark' check (theme in ('dark', 'day', 'system')),
  density text not null default 'comfortable' check (density in ('comfortable', 'compact')),

  -- Notification preferences
  notify_in_app boolean not null default true,
  notify_team_invites boolean not null default true,
  notify_team_join_requests boolean not null default true,
  notify_team_new_members boolean not null default true,
  notify_team_updates boolean not null default true,
  notify_project_task_assigned boolean not null default true,
  notify_project_task_deadlines boolean not null default true,
  notify_project_updates boolean not null default true,
  notify_project_milestones boolean not null default true,
  notify_hackathon_prep boolean not null default true,
  notify_hackathon_deadlines boolean not null default true,
  notify_hackathon_submissions boolean not null default true,

  -- AI & Project Builder default preferences
  ai_preferred_domains text[] not null default '{}',
  ai_preferred_technologies text[] not null default '{}',
  ai_default_difficulty text not null default 'Intermediate',
  ai_preferred_project_type text not null default 'Web Application',
  ai_default_team_size text not null default '3 Members',
  ai_preferred_duration text not null default '48 hours',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_settings enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'user_settings' and policyname = 'Users manage own user_settings') then
    create policy "Users manage own user_settings"
  on public.user_settings for all to authenticated
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);
  end if;
end $$;

-- Extend user_profiles with granular privacy & discovery flags
alter table if exists public.user_profiles
  add column if not exists allow_discovery boolean not null default true,
  add column if not exists show_skills boolean not null default true,
  add column if not exists show_achievements boolean not null default true,
  add column if not exists show_collaboration_availability boolean not null default true;

-- Restrict public discovery policy: only opted-in profiles are readable, never expose email from client queries.
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'user_profiles' and policyname = 'Public discovery of opted-in user_profiles') then
    create policy "Public discovery of opted-in user_profiles"
  on public.user_profiles for select to authenticated
  using (is_public = true and allow_discovery = true);
  end if;
end $$;

create index if not exists user_profiles_public_discovery_idx
  on public.user_profiles (is_public, allow_discovery)
  where is_public = true and allow_discovery = true;

-- >>> SOURCE: supabase/migrations/0006_complete_persistence_and_notifications.sql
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

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'team_join_requests' and policyname = 'Requester and team owner view join requests') then
    create policy "Requester and team owner view join requests"
  on public.team_join_requests for select to authenticated
  using (
    auth.uid()::text = requester_id
    or exists (select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()::text)
  );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'team_join_requests' and policyname = 'Users create own join requests') then
    create policy "Users create own join requests"
  on public.team_join_requests for insert to authenticated
  with check (auth.uid()::text = requester_id);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'team_join_requests' and policyname = 'Team owners update join request status') then
    create policy "Team owners update join request status"
  on public.team_join_requests for update to authenticated
  using (exists (select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()::text))
  with check (exists (select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()::text));
  end if;
end $$;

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

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'resource_bookmarks' and policyname = 'Users manage own resource bookmarks') then
    create policy "Users manage own resource bookmarks"
  on public.resource_bookmarks for all to authenticated
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);
  end if;
end $$;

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

-- >>> SOURCE: supabase/migrations/0007_idea_discovery_tables.sql
-- HackPrep Idea Discovery Schema: idea_requests, generated_ideas, and saved_ideas extensions
-- Compatible with both login_database text IDs and Supabase Auth UUIDs (default auth.uid()::text).

create table if not exists public.idea_requests (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default auth.uid()::text,
  domain text not null,
  problem_statement text not null default '',
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  available_time text not null,
  team_size text not null,
  preferred_technologies text[] not null default '{}',
  additional_requirements text not null default '',
  idea_count integer not null check (idea_count in (3, 5)),
  created_at timestamptz not null default now()
);

create index if not exists idea_requests_user_created_idx
  on public.idea_requests (user_id, created_at desc);

create table if not exists public.generated_ideas (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.idea_requests (id) on delete cascade,
  user_id text not null default auth.uid()::text,
  idea jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists generated_ideas_request_idx
  on public.generated_ideas (request_id, created_at asc);

create index if not exists generated_ideas_user_idx
  on public.generated_ideas (user_id, created_at desc);

-- Extend existing saved_ideas table cleanly without creating duplicates
alter table if exists public.saved_ideas
  alter column user_id set default auth.uid()::text,
  add column if not exists idea jsonb,
  add column if not exists request_id uuid references public.idea_requests (id) on delete set null;

create index if not exists saved_ideas_request_idx
  on public.saved_ideas (request_id);

alter table public.idea_requests enable row level security;
alter table public.generated_ideas enable row level security;
alter table public.saved_ideas enable row level security;

-- idea_requests RLS
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'idea_requests' and policyname = 'Users select own idea_requests') then
    create policy "Users select own idea_requests"
  on public.idea_requests for select to authenticated using (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'idea_requests' and policyname = 'Users insert own idea_requests') then
    create policy "Users insert own idea_requests"
  on public.idea_requests for insert to authenticated with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'idea_requests' and policyname = 'Users update own idea_requests') then
    create policy "Users update own idea_requests"
  on public.idea_requests for update to authenticated
  using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'idea_requests' and policyname = 'Users delete own idea_requests') then
    create policy "Users delete own idea_requests"
  on public.idea_requests for delete to authenticated using (user_id = auth.uid()::text);
  end if;
end $$;

-- generated_ideas RLS
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'generated_ideas' and policyname = 'Users select own generated_ideas') then
    create policy "Users select own generated_ideas"
  on public.generated_ideas for select to authenticated using (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'generated_ideas' and policyname = 'Users insert own generated_ideas') then
    create policy "Users insert own generated_ideas"
  on public.generated_ideas for insert to authenticated with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'generated_ideas' and policyname = 'Users update own generated_ideas') then
    create policy "Users update own generated_ideas"
  on public.generated_ideas for update to authenticated
  using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'generated_ideas' and policyname = 'Users delete own generated_ideas') then
    create policy "Users delete own generated_ideas"
  on public.generated_ideas for delete to authenticated using (user_id = auth.uid()::text);
  end if;
end $$;

-- saved_ideas RLS (idempotent ensure)
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'saved_ideas' and policyname = 'Users select only their own saved ideas') then
    create policy "Users select only their own saved ideas"
  on public.saved_ideas for select to authenticated using (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'saved_ideas' and policyname = 'Users insert only their own saved ideas') then
    create policy "Users insert only their own saved ideas"
  on public.saved_ideas for insert to authenticated with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'saved_ideas' and policyname = 'Users update only their own saved ideas') then
    create policy "Users update only their own saved ideas"
  on public.saved_ideas for update to authenticated
  using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'saved_ideas' and policyname = 'Users delete only their own saved ideas') then
    create policy "Users delete only their own saved ideas"
  on public.saved_ideas for delete to authenticated using (user_id = auth.uid()::text);
  end if;
end $$;

-- >>> SOURCE: supabase/migrations/0008_project_validator.sql
-- HackPrep Project Validator Persistence & Revision History Schema
-- Safe & idempotent: compatible with both Supabase Auth UUIDs and login_database user IDs.


create table if not exists public.project_validations (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default auth.uid()::text,
  source_idea_id uuid null,
  project_name text not null,
  domain text not null,
  problem_statement text not null,
  proposed_solution text not null,
  target_users text not null default '',
  development_time text not null,
  judging_criteria text not null default '',
  team_size text not null,
  tech_stack text[] not null default '{}',
  team_skills text[] not null default '{}',
  report jsonb not null,
  status text not null default 'validated' check (status in ('draft', 'validated', 'saved')),
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists project_validations_user_created_idx
  on public.project_validations (user_id, created_at desc);

alter table public.project_validations enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validations' and policyname = 'Users select own project_validations') then
    create policy "Users select own project_validations" on public.project_validations for select to authenticated
  using (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validations' and policyname = 'Users insert own project_validations') then
    create policy "Users insert own project_validations" on public.project_validations for insert to authenticated
  with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validations' and policyname = 'Users update own project_validations') then
    create policy "Users update own project_validations" on public.project_validations for update to authenticated
  using (user_id = auth.uid()::text)
  with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validations' and policyname = 'Users delete own project_validations') then
    create policy "Users delete own project_validations" on public.project_validations for delete to authenticated
  using (user_id = auth.uid()::text);
  end if;
end $$;

create table if not exists public.project_validation_revisions (
  id uuid primary key default gen_random_uuid(),
  validation_id uuid not null references public.project_validations (id) on delete cascade,
  user_id text not null default auth.uid()::text,
  revision integer not null,
  input_snapshot jsonb not null,
  report jsonb not null,
  changes_summary text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists project_validation_revisions_parent_idx
  on public.project_validation_revisions (validation_id, revision desc);

alter table public.project_validation_revisions enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validation_revisions' and policyname = 'Users select own project_validation_revisions') then
    create policy "Users select own project_validation_revisions" on public.project_validation_revisions for select to authenticated
  using (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validation_revisions' and policyname = 'Users insert own project_validation_revisions') then
    create policy "Users insert own project_validation_revisions" on public.project_validation_revisions for insert to authenticated
  with check (
    user_id = auth.uid()::text
    and exists (
      select 1 from public.project_validations pv
      where pv.id = validation_id and pv.user_id = auth.uid()::text
    )
  );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validation_revisions' and policyname = 'Users update own project_validation_revisions') then
    create policy "Users update own project_validation_revisions" on public.project_validation_revisions for update to authenticated
  using (user_id = auth.uid()::text)
  with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validation_revisions' and policyname = 'Users delete own project_validation_revisions') then
    create policy "Users delete own project_validation_revisions" on public.project_validation_revisions for delete to authenticated
  using (user_id = auth.uid()::text);
  end if;
end $$;

-- >>> SOURCE: supabase/migrations/0009_idea_discovery_enhancements.sql
-- HackPrep Idea Discovery Enhancements Schema
-- Safe & idempotent: extends existing tables cleanly without duplicating tables or dropping user data.
-- Compatible with both Supabase Auth UUIDs and login_database user IDs (auth.uid()::text).

-- 1. Persistent Wizard Drafts per user
create table if not exists public.idea_discovery_drafts (
  user_id text primary key default auth.uid()::text,
  current_step smallint not null default 1 check (current_step in (1, 2, 3)),
  brief jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.idea_discovery_drafts enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'idea_discovery_drafts' and policyname = 'Users select own idea_discovery_drafts') then
    create policy "Users select own idea_discovery_drafts"
  on public.idea_discovery_drafts for select to authenticated
  using (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'idea_discovery_drafts' and policyname = 'Users insert own idea_discovery_drafts') then
    create policy "Users insert own idea_discovery_drafts"
  on public.idea_discovery_drafts for insert to authenticated
  with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'idea_discovery_drafts' and policyname = 'Users update own idea_discovery_drafts') then
    create policy "Users update own idea_discovery_drafts"
  on public.idea_discovery_drafts for update to authenticated
  using (user_id = auth.uid()::text)
  with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'idea_discovery_drafts' and policyname = 'Users delete own idea_discovery_drafts') then
    create policy "Users delete own idea_discovery_drafts"
  on public.idea_discovery_drafts for delete to authenticated
  using (user_id = auth.uid()::text);
  end if;
end $$;

-- 2. Extend idea_requests with purpose, custom domain/time, and team skills
alter table if exists public.idea_requests
  add column if not exists custom_domain text not null default '',
  add column if not exists custom_time text not null default '',
  add column if not exists project_purpose text not null default 'Hackathon',
  add column if not exists team_skills text[] not null default '{}';

-- 3. Extend generated_ideas with validator link metadata
alter table if exists public.generated_ideas
  add column if not exists validator_id uuid null references public.project_validations (id) on delete set null,
  add column if not exists updated_at timestamptz not null default now();

-- 4. Extend saved_ideas with non-destructive custom_title and validator link
alter table if exists public.saved_ideas
  add column if not exists custom_title text not null default '',
  add column if not exists validator_id uuid null references public.project_validations (id) on delete set null,
  add column if not exists domain text not null default '',
  add column if not exists updated_at timestamptz not null default now();

create index if not exists saved_ideas_user_validator_idx
  on public.saved_ideas (user_id, validator_id);

-- >>> SOURCE: supabase/migrations/0010_idea_discovery_persistence_complete.sql
-- HackPrep Complete Idea Discovery Persistence, Status, Links & Comparisons
-- Safe & idempotent: extends existing tables cleanly without dropping data.

-- 1. Generation status on idea_requests
alter table if exists public.idea_requests
  add column if not exists status text not null default 'completed'
    check (status in ('pending', 'completed', 'failed'));

create index if not exists idea_requests_user_status_created_idx
  on public.idea_requests (user_id, status, created_at desc);

-- 2. Extend saved_ideas cleanly for full structured Idea Discovery persistence
alter table if exists public.saved_ideas
  add column if not exists generated_idea_id uuid null references public.generated_ideas (id) on delete set null,
  add column if not exists status text not null default 'saved'
    check (status in ('saved', 'validated', 'archived')),
  add column if not exists feasibility text not null default '',
  add column if not exists estimated_time text not null default '',
  add column if not exists team_size text not null default '';

create index if not exists saved_ideas_user_generated_idx
  on public.saved_ideas (user_id, generated_idea_id);

-- 3. Extend idea_discovery_drafts with explicit queryable columns alongside brief jsonb
alter table if exists public.idea_discovery_drafts
  add column if not exists id uuid not null default gen_random_uuid(),
  add column if not exists selected_domain text not null default '',
  add column if not exists problem_context text not null default '',
  add column if not exists difficulty text not null default 'Intermediate',
  add column if not exists available_time text not null default '24–48 Hours',
  add column if not exists team_size text not null default '3–4 Members',
  add column if not exists selected_technologies text[] not null default '{}',
  add column if not exists additional_requirements text not null default '',
  add column if not exists idea_count integer not null default 3;

-- 4. Persistent Comparison Selections per user
create table if not exists public.idea_comparisons (
  user_id text primary key default auth.uid()::text,
  source_type text not null default 'generated' check (source_type in ('generated', 'saved')),
  idea_ids text[] not null default '{}',
  ideas_snapshot jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.idea_comparisons enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'idea_comparisons' and policyname = 'Users select own idea_comparisons') then
    create policy "Users select own idea_comparisons"
  on public.idea_comparisons for select to authenticated
  using (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'idea_comparisons' and policyname = 'Users insert own idea_comparisons') then
    create policy "Users insert own idea_comparisons"
  on public.idea_comparisons for insert to authenticated
  with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'idea_comparisons' and policyname = 'Users update own idea_comparisons') then
    create policy "Users update own idea_comparisons"
  on public.idea_comparisons for update to authenticated
  using (user_id = auth.uid()::text)
  with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'idea_comparisons' and policyname = 'Users delete own idea_comparisons') then
    create policy "Users delete own idea_comparisons"
  on public.idea_comparisons for delete to authenticated
  using (user_id = auth.uid()::text);
  end if;
end $$;


-- >>> SOURCE: supabase/migrations/0011_project_validator_enhancements.sql
-- HackPrep Project Validator Enhancements: Persistent Drafts, Fix Checklist State, and Source Metadata
-- Safe & idempotent: compatible with existing 0008_project_validator.sql schema.

alter table if exists public.project_validations
  add column if not exists draft_input jsonb null,
  add column if not exists resolved_fixes text[] not null default '{}',
  add column if not exists source_idea_title text not null default '';

-- >>> SOURCE: supabase/migrations/0012_technical_blueprint.sql
-- HackPrep Technical Blueprint Schema, Revisions, Workspace Integration & Transactional Handoff
create table if not exists public.project_blueprints (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default auth.uid()::text,
  source_validation_id uuid null references public.project_validations (id) on delete set null,
  source_idea_id uuid null,
  project_context jsonb not null default '{}'::jsonb,
  sections jsonb not null default '{}'::jsonb,
  section_status jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'saved', 'approved')),
  revision integer not null default 1,
  approved_revision integer null,
  linked_project_id uuid null references public.projects (id) on delete set null,
  linked_workspace_id uuid null references public.workspaces (id) on delete set null,
  approved_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists project_blueprints_user_updated_idx
  on public.project_blueprints (user_id, updated_at desc);

alter table public.project_blueprints enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_blueprints' and policyname = 'Users select own project_blueprints') then
    create policy "Users select own project_blueprints"
  on public.project_blueprints for select to authenticated using (user_id = auth.uid()::text);
  end if;
end $$;
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_blueprints' and policyname = 'Users insert own project_blueprints') then
    create policy "Users insert own project_blueprints"
  on public.project_blueprints for insert to authenticated with check (user_id = auth.uid()::text);
  end if;
end $$;
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_blueprints' and policyname = 'Users update own project_blueprints') then
    create policy "Users update own project_blueprints"
  on public.project_blueprints for update to authenticated using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
end $$;
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_blueprints' and policyname = 'Users delete own project_blueprints') then
    create policy "Users delete own project_blueprints"
  on public.project_blueprints for delete to authenticated using (user_id = auth.uid()::text);
  end if;
end $$;

create table if not exists public.blueprint_revisions (
  id uuid primary key default gen_random_uuid(),
  blueprint_id uuid not null references public.project_blueprints (id) on delete cascade,
  revision integer not null,
  sections jsonb not null,
  project_context jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists blueprint_revisions_parent_idx
  on public.blueprint_revisions (blueprint_id, revision desc);

alter table public.blueprint_revisions enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'blueprint_revisions' and policyname = 'Users select own blueprint_revisions') then
    create policy "Users select own blueprint_revisions"
  on public.blueprint_revisions for select to authenticated
  using (exists (select 1 from public.project_blueprints pb where pb.id = blueprint_id and pb.user_id = auth.uid()::text));
  end if;
end $$;
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'blueprint_revisions' and policyname = 'Users insert own blueprint_revisions') then
    create policy "Users insert own blueprint_revisions"
  on public.blueprint_revisions for insert to authenticated
  with check (exists (select 1 from public.project_blueprints pb where pb.id = blueprint_id and pb.user_id = auth.uid()::text));
  end if;
end $$;
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'blueprint_revisions' and policyname = 'Users update own blueprint_revisions') then
    create policy "Users update own blueprint_revisions"
  on public.blueprint_revisions for update to authenticated
  using (exists (select 1 from public.project_blueprints pb where pb.id = blueprint_id and pb.user_id = auth.uid()::text))
  with check (exists (select 1 from public.project_blueprints pb where pb.id = blueprint_id and pb.user_id = auth.uid()::text));
  end if;
end $$;
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'blueprint_revisions' and policyname = 'Users delete own blueprint_revisions') then
    create policy "Users delete own blueprint_revisions"
  on public.blueprint_revisions for delete to authenticated
  using (exists (select 1 from public.project_blueprints pb where pb.id = blueprint_id and pb.user_id = auth.uid()::text));
  end if;
end $$;

alter table if exists public.projects
  add column if not exists source_blueprint_id uuid null references public.project_blueprints (id) on delete set null;
alter table if exists public.workspaces
  add column if not exists source_blueprint_id uuid null references public.project_blueprints (id) on delete set null;
alter table if exists public.tasks
  add column if not exists blueprint_id uuid null references public.project_blueprints (id) on delete set null,
  add column if not exists phase text not null default '',
  add column if not exists assignee_label text not null default '',
  add column if not exists source text not null default 'manual';

create index if not exists tasks_blueprint_idx on public.tasks (blueprint_id);

-- >>> SOURCE: supabase/migrations/0013_central_project_link.sql
-- HackPrep Central Project Anchor & Cross-Module Foreign Keys
alter table if exists public.projects
  add column if not exists domain text not null default '',
  add column if not exists problem_statement text not null default '',
  add column if not exists proposed_solution text not null default '',
  add column if not exists target_users text not null default '',
  add column if not exists saved_idea_id uuid null references public.saved_ideas (id) on delete set null,
  add column if not exists source_validation_id uuid null references public.project_validations (id) on delete set null;

create index if not exists projects_saved_idea_idx on public.projects (saved_idea_id);
create index if not exists projects_source_validation_idx on public.projects (source_validation_id);
create index if not exists projects_source_blueprint_idx on public.projects (source_blueprint_id);

alter table if exists public.saved_ideas
  add column if not exists project_id uuid null references public.projects (id) on delete set null;
create index if not exists saved_ideas_project_idx on public.saved_ideas (project_id);

alter table if exists public.project_validations
  add column if not exists project_id uuid null references public.projects (id) on delete set null;
create index if not exists project_validations_project_idx on public.project_validations (project_id);

create index if not exists project_blueprints_linked_project_idx on public.project_blueprints (linked_project_id);
create index if not exists workspaces_project_idx on public.workspaces (project_id);

create or replace function public.approve_blueprint_to_workspace(
  p_blueprint_id uuid,
  p_user_id text,
  p_project_title text,
  p_idea_summary text,
  p_keep_linked boolean,
  p_tasks jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_bp record;
  v_project_id uuid;
  v_workspace_id uuid;
  v_task jsonb;
  v_inserted_count integer := 0;
  v_now timestamptz := now();
  v_doc_summary text;
  v_default_checklist jsonb := '[
    {"id":"repo","label":"Public repository & README ready","done":false},
    {"id":"demo","label":"2-minute demo video recorded","done":false},
    {"id":"pitch","label":"Architecture & pitch slides finalized","done":false}
  ]'::jsonb;
begin
  select id, user_id, revision, source_validation_id, source_idea_id, linked_project_id, linked_workspace_id
  into v_bp
  from public.project_blueprints
  where id = p_blueprint_id and user_id = p_user_id
  for update;

  if not found then
    raise exception 'Blueprint not found or unauthorized.';
  end if;

  if not exists (select 1 from public.user_profiles where user_id = p_user_id) then
    insert into public.user_profiles (user_id, full_name, username)
    values (p_user_id, 'HackPrep Builder', 'builder')
    on conflict (user_id) do nothing;
  end if;

  v_project_id := v_bp.linked_project_id;

  if v_project_id is null and v_bp.source_validation_id is not null then
    select project_id into v_project_id
    from public.project_validations
    where id = v_bp.source_validation_id and user_id = p_user_id
    limit 1;
  end if;

  if v_project_id is null and v_bp.source_idea_id is not null then
    select project_id into v_project_id
    from public.saved_ideas
    where id = v_bp.source_idea_id and user_id = p_user_id
    limit 1;
  end if;

  if v_project_id is not null then
    update public.projects
    set
      title = left(trim(p_project_title), 120),
      idea_summary = case when length(trim(coalesce(p_idea_summary, ''))) > 0 then left(trim(p_idea_summary), 500) else idea_summary end,
      status = 'Development',
      source_blueprint_id = case when p_keep_linked then p_blueprint_id else source_blueprint_id end,
      source_validation_id = coalesce(source_validation_id, v_bp.source_validation_id),
      saved_idea_id = coalesce(saved_idea_id, v_bp.source_idea_id),
      updated_at = v_now
    where id = v_project_id and owner_id = p_user_id;
  else
    insert into public.projects (
      owner_id, title, idea_summary, status, saved_idea_id, source_validation_id, source_blueprint_id, updated_at
    )
    values (
      p_user_id,
      left(trim(p_project_title), 120),
      left(trim(p_idea_summary), 500),
      'Development',
      v_bp.source_idea_id,
      v_bp.source_validation_id,
      case when p_keep_linked then p_blueprint_id else null end,
      v_now
    )
    returning id into v_project_id;
  end if;

  v_doc_summary := left(trim(coalesce(p_idea_summary, '')), 1500);
  v_workspace_id := v_bp.linked_workspace_id;

  if v_workspace_id is null then
    select id into v_workspace_id
    from public.workspaces
    where project_id = v_project_id and owner_id = p_user_id
    limit 1;
  end if;

  if v_workspace_id is not null then
    update public.workspaces
    set
      name = left(trim(p_project_title) || ' Workspace', 140),
      documentation = case when length(trim(coalesce(documentation, ''))) = 0 then v_doc_summary else documentation end,
      source_blueprint_id = case when p_keep_linked then p_blueprint_id else source_blueprint_id end
    where id = v_workspace_id and owner_id = p_user_id;
  else
    insert into public.workspaces (owner_id, project_id, name, documentation, submission_checklist, source_blueprint_id)
    values (
      p_user_id,
      v_project_id,
      left(trim(p_project_title) || ' Workspace', 140),
      v_doc_summary,
      v_default_checklist,
      case when p_keep_linked then p_blueprint_id else null end
    )
    returning id into v_workspace_id;
  end if;

  if v_bp.source_validation_id is not null then
    update public.project_validations
    set project_id = v_project_id
    where id = v_bp.source_validation_id and user_id = p_user_id and project_id is null;
  end if;

  if v_bp.source_idea_id is not null then
    update public.saved_ideas
    set project_id = v_project_id
    where id = v_bp.source_idea_id and user_id = p_user_id and project_id is null;
  end if;

  for v_task in select * from jsonb_array_elements(coalesce(p_tasks, '[]'::jsonb))
  loop
    insert into public.tasks (
      workspace_id, assignee_id, title, status, priority, due_at,
      blueprint_id, phase, assignee_label, source
    )
    values (
      v_workspace_id,
      p_user_id,
      left(trim(coalesce(v_task->>'title', 'Blueprint Task')), 200),
      'todo',
      case when (v_task->>'priority') in ('low', 'medium', 'high') then (v_task->>'priority') else 'medium' end,
      nullif(v_task->>'due_date', '')::timestamptz,
      p_blueprint_id,
      left(coalesce(v_task->>'phase', ''), 120),
      left(coalesce(v_task->>'assignee_label', 'Unassigned'), 120),
      'blueprint'
    );
    v_inserted_count := v_inserted_count + 1;
  end loop;

  update public.project_blueprints
  set
    status = 'approved',
    approved_revision = revision,
    linked_project_id = v_project_id,
    linked_workspace_id = v_workspace_id,
    approved_at = coalesce(approved_at, v_now),
    updated_at = v_now
  where id = p_blueprint_id and user_id = p_user_id;

  return jsonb_build_object(
    'project_id', v_project_id,
    'workspace_id', v_workspace_id,
    'inserted_count', v_inserted_count,
    'approved_at', v_now
  );
end;
$$;

-- ============================================================================
-- MIGRATION 0014: Project Workspace Foundation
-- ============================================================================

-- HackPrep Project Workspace Foundation Schema, RLS, Team Hub Triggers & Atomic Blueprint Import RPC
-- Safe & idempotent: compatible with migrations 0001 through 0013 without modifying or breaking existing tables.

-- 1. Core Workspace Projects table
create table if not exists public.workspace_projects (
  id uuid primary key default gen_random_uuid(),
  team_id uuid null references public.teams (id) on delete set null,
  owner_id text not null default auth.uid()::text references public.user_profiles (user_id) on delete cascade,
  central_project_id uuid null references public.projects (id) on delete set null,
  blueprint_id uuid null references public.project_blueprints (id) on delete set null,
  blueprint_revision integer null,
  validation_id uuid null references public.project_validations (id) on delete set null,
  name text not null check (char_length(trim(name)) >= 2),
  hackathon_name text null,
  submission_deadline timestamptz null,
  timezone text not null default 'UTC',
  status text not null default 'active' check (status in ('active', 'submitted', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists workspace_projects_owner_status_idx
  on public.workspace_projects (owner_id, status, updated_at desc);

create index if not exists workspace_projects_team_status_idx
  on public.workspace_projects (team_id, status)
  where team_id is not null;

create index if not exists workspace_projects_blueprint_rev_idx
  on public.workspace_projects (blueprint_id, blueprint_revision)
  where blueprint_id is not null;

-- 2. Membership & Ownership SQL Helper Functions (built on Team Hub tables)
create or replace function public.is_project_member(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_projects wp
    where wp.id = p_project_id
      and (
        wp.owner_id = (select auth.uid()::text)
        or (
          wp.team_id is not null
          and (
            exists (
              select 1 from public.team_members tm
              where tm.team_id = wp.team_id and tm.user_id = (select auth.uid()::text)
            )
            or exists (
              select 1 from public.teams t
              where t.id = wp.team_id and t.owner_id = (select auth.uid()::text)
            )
          )
        )
      )
  );
$$;

create or replace function public.is_project_owner(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_projects wp
    where wp.id = p_project_id
      and wp.owner_id = (select auth.uid()::text)
  );
$$;

-- 3. Workspace Tasks, Subtasks & Comments
create table if not exists public.workspace_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 1),
  description text not null default '',
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  assignee_id text null references public.user_profiles (user_id) on delete set null,
  due_date date null,
  estimate_hours numeric null,
  labels text[] not null default '{}',
  is_blocked boolean not null default false,
  blocked_reason text null,
  phase text null,
  source text not null default 'manual' check (source in ('blueprint', 'manual')),
  blueprint_ref text null,
  position numeric not null default 0,
  created_by text not null default auth.uid()::text references public.user_profiles (user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz null
);

create index if not exists workspace_tasks_project_status_idx
  on public.workspace_tasks (project_id, status);

create index if not exists workspace_tasks_project_due_idx
  on public.workspace_tasks (project_id, due_date);

create index if not exists workspace_tasks_project_created_idx
  on public.workspace_tasks (project_id, created_at desc);

create table if not exists public.task_subtasks (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.workspace_tasks (id) on delete cascade,
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 1),
  done boolean not null default false,
  position numeric not null default 0
);

create index if not exists task_subtasks_task_pos_idx
  on public.task_subtasks (task_id, position);

create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.workspace_tasks (id) on delete cascade,
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  author_id text not null default auth.uid()::text references public.user_profiles (user_id) on delete cascade,
  body text not null check (char_length(trim(body)) >= 1),
  created_at timestamptz not null default now()
);

create index if not exists task_comments_project_created_idx
  on public.task_comments (project_id, created_at desc);

-- 4. Workspace Milestones (separate from legacy public.milestones)
create table if not exists public.workspace_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 1),
  due_date date null,
  phase text null,
  sort integer not null default 0,
  is_completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists workspace_milestones_project_due_idx
  on public.workspace_milestones (project_id, due_date, sort);

-- 5. Documents & Document Versions
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  kind text not null check (kind in ('problem', 'solution', 'features', 'architecture', 'team_responsibilities', 'decision_log', 'custom')),
  title text not null check (char_length(trim(title)) >= 1),
  content text not null default '',
  source_blueprint_section text null,
  updated_by text not null default auth.uid()::text references public.user_profiles (user_id) on delete set null,
  updated_at timestamptz not null default now()
);

create index if not exists documents_project_updated_idx
  on public.documents (project_id, updated_at desc);

create table if not exists public.document_versions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents (id) on delete cascade,
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  content text not null default '',
  saved_by text not null default auth.uid()::text references public.user_profiles (user_id) on delete set null,
  saved_at timestamptz not null default now()
);

create index if not exists document_versions_doc_saved_idx
  on public.document_versions (document_id, saved_at desc);

-- 6. Check-ins & Activity Events
create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  user_id text not null default auth.uid()::text references public.user_profiles (user_id) on delete cascade,
  did text not null check (char_length(trim(did)) >= 1),
  next text not null check (char_length(trim(next)) >= 1),
  blockers text null,
  created_at timestamptz not null default now()
);

create index if not exists checkins_project_created_idx
  on public.checkins (project_id, created_at desc);

create table if not exists public.activity_events (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  actor_id text not null default auth.uid()::text references public.user_profiles (user_id) on delete set null,
  type text not null,
  entity_type text not null,
  entity_id text null,
  summary text not null,
  created_at timestamptz not null default now()
);

create index if not exists activity_events_project_created_idx
  on public.activity_events (project_id, created_at desc);

-- 7. Submission Items & Judging Criteria
create table if not exists public.submission_items (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  group_name text not null,
  title text not null check (char_length(trim(title)) >= 1),
  required boolean not null default true,
  status text not null default 'open' check (status in ('open', 'ready')),
  owner_id text null references public.user_profiles (user_id) on delete set null,
  link text null,
  source text null,
  sort integer not null default 0
);

create index if not exists submission_items_project_status_idx
  on public.submission_items (project_id, status, sort);

create table if not exists public.judging_criteria (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  criterion text not null check (char_length(trim(criterion)) >= 1),
  submission_item_id uuid null references public.submission_items (id) on delete set null
);

create index if not exists judging_criteria_project_idx
  on public.judging_criteria (project_id);

-- 8. Row Level Security across all Workspace tables
alter table public.workspace_projects enable row level security;
alter table public.workspace_tasks enable row level security;
alter table public.task_subtasks enable row level security;
alter table public.task_comments enable row level security;
alter table public.workspace_milestones enable row level security;
alter table public.documents enable row level security;
alter table public.document_versions enable row level security;
alter table public.checkins enable row level security;
alter table public.activity_events enable row level security;
alter table public.submission_items enable row level security;
alter table public.judging_criteria enable row level security;

-- workspace_projects policies (owner only for settings, deadline, archive, delete; members can read)
drop policy if exists "Project members view workspace_projects" on public.workspace_projects;
create policy "Project members view workspace_projects"
  on public.workspace_projects for select to authenticated
  using (public.is_project_member(id));

drop policy if exists "Owners insert workspace_projects" on public.workspace_projects;
create policy "Owners insert workspace_projects"
  on public.workspace_projects for insert to authenticated
  with check (
    owner_id = (select auth.uid()::text)
    and (
      team_id is null
      or exists (
        select 1 from public.teams t
        where t.id = team_id
          and (
            t.owner_id = (select auth.uid()::text)
            or exists (
              select 1 from public.team_members tm
              where tm.team_id = t.id and tm.user_id = (select auth.uid()::text)
            )
          )
      )
    )
  );

drop policy if exists "Only owner updates workspace_projects" on public.workspace_projects;
create policy "Only owner updates workspace_projects"
  on public.workspace_projects for update to authenticated
  using (public.is_project_owner(id))
  with check (public.is_project_owner(id));

drop policy if exists "Only owner deletes workspace_projects" on public.workspace_projects;
create policy "Only owner deletes workspace_projects"
  on public.workspace_projects for delete to authenticated
  using (public.is_project_owner(id));

-- Child table RLS policies (project members read and write via is_project_member)
drop policy if exists "Project members manage workspace_tasks" on public.workspace_tasks;
create policy "Project members manage workspace_tasks"
  on public.workspace_tasks for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage task_subtasks" on public.task_subtasks;
create policy "Project members manage task_subtasks"
  on public.task_subtasks for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage task_comments" on public.task_comments;
create policy "Project members manage task_comments"
  on public.task_comments for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage workspace_milestones" on public.workspace_milestones;
create policy "Project members manage workspace_milestones"
  on public.workspace_milestones for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage documents" on public.documents;
create policy "Project members manage documents"
  on public.documents for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage document_versions" on public.document_versions;
create policy "Project members manage document_versions"
  on public.document_versions for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage checkins" on public.checkins;
create policy "Project members manage checkins"
  on public.checkins for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage activity_events" on public.activity_events;
create policy "Project members manage activity_events"
  on public.activity_events for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage submission_items" on public.submission_items;
create policy "Project members manage submission_items"
  on public.submission_items for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage judging_criteria" on public.judging_criteria;
create policy "Project members manage judging_criteria"
  on public.judging_criteria for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

-- 9. Team Hub Member Removal Trigger: unassigns open tasks automatically
create or replace function public.unassign_removed_team_member_tasks()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.workspace_tasks wt
  set assignee_id = null,
      updated_at = now()
  from public.workspace_projects wp
  where wt.project_id = wp.id
    and wp.team_id = old.team_id
    and wt.assignee_id = old.user_id
    and wt.status in ('todo', 'in_progress');

  update public.submission_items si
  set owner_id = null
  from public.workspace_projects wp
  where si.project_id = wp.id
    and wp.team_id = old.team_id
    and si.owner_id = old.user_id
    and si.status = 'open';

  return old;
end;
$$;

drop trigger if exists trg_unassign_removed_team_member_tasks on public.team_members;
create trigger trg_unassign_removed_team_member_tasks
  after delete on public.team_members
  for each row
  execute function public.unassign_removed_team_member_tasks();

-- 10. Atomic Transactional RPC: Create Workspace Project from Technical Blueprint (All-or-Nothing)
create or replace function public.create_workspace_project_from_blueprint(
  p_owner_id text,
  p_team_id uuid,
  p_blueprint_id uuid,
  p_name text,
  p_hackathon_name text,
  p_submission_deadline timestamptz,
  p_timezone text,
  p_allow_duplicate boolean,
  p_milestones jsonb,
  p_tasks jsonb,
  p_documents jsonb,
  p_submission_items jsonb,
  p_judging_criteria jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_bp record;
  v_existing_id uuid;
  v_central_project_id uuid;
  v_project_id uuid;
  v_item jsonb;
  v_assignee text;
  v_task_count integer := 0;
  v_now timestamptz := now();
begin
  select id, user_id, revision, source_validation_id, source_idea_id, linked_project_id
  into v_bp
  from public.project_blueprints
  where id = p_blueprint_id and user_id = p_owner_id
  for update;

  if not found then
    raise exception 'Blueprint not found or unauthorized.';
  end if;

  if p_team_id is not null then
    if not exists (
      select 1 from public.teams t
      where t.id = p_team_id
        and (
          t.owner_id = p_owner_id
          or exists (
            select 1 from public.team_members tm
            where tm.team_id = p_team_id and tm.user_id = p_owner_id
          )
        )
    ) then
      raise exception 'Selected team does not exist or you are not a member.';
    end if;
  end if;

  if not coalesce(p_allow_duplicate, false) then
    select id into v_existing_id
    from public.workspace_projects
    where blueprint_id = p_blueprint_id
      and blueprint_revision = v_bp.revision
      and status = 'active'
      and owner_id = p_owner_id
    limit 1;

    if v_existing_id is not null then
      raise exception 'DUPLICATE_BLUEPRINT_PROJECT:%', v_existing_id;
    end if;
  end if;

  if not exists (select 1 from public.user_profiles where user_id = p_owner_id) then
    insert into public.user_profiles (user_id, full_name, username)
    values (p_owner_id, 'HackPrep Builder', 'builder')
    on conflict (user_id) do nothing;
  end if;

  v_central_project_id := v_bp.linked_project_id;
  if v_central_project_id is null then
    insert into public.projects (
      owner_id, title, status, saved_idea_id, source_validation_id, source_blueprint_id, updated_at
    )
    values (
      p_owner_id,
      left(trim(p_name), 120),
      'Development',
      v_bp.source_idea_id,
      v_bp.source_validation_id,
      p_blueprint_id,
      v_now
    )
    returning id into v_central_project_id;
  end if;

  insert into public.workspace_projects (
    team_id, owner_id, central_project_id, blueprint_id, blueprint_revision, validation_id,
    name, hackathon_name, submission_deadline, timezone, status, created_at, updated_at
  )
  values (
    p_team_id,
    p_owner_id,
    v_central_project_id,
    p_blueprint_id,
    v_bp.revision,
    v_bp.source_validation_id,
    trim(p_name),
    nullif(trim(coalesce(p_hackathon_name, '')), ''),
    p_submission_deadline,
    coalesce(nullif(trim(coalesce(p_timezone, '')), ''), 'UTC'),
    'active',
    v_now,
    v_now
  )
  returning id into v_project_id;

  -- Milestones from blueprint roadmap phases
  for v_item in select * from jsonb_array_elements(coalesce(p_milestones, '[]'::jsonb))
  loop
    insert into public.workspace_milestones (project_id, title, due_date, phase, sort)
    values (
      v_project_id,
      v_item->>'title',
      case when nullif(trim(coalesce(v_item->>'due_date', '')), '') is not null then (v_item->>'due_date')::date else null end,
      nullif(trim(coalesce(v_item->>'phase', '')), ''),
      coalesce((v_item->>'sort')::integer, 0)
    );
  end loop;

  -- Tasks from blueprint roadmap tasks (assignees verified against real Team Hub members)
  for v_item in select * from jsonb_array_elements(coalesce(p_tasks, '[]'::jsonb))
  loop
    v_assignee := nullif(trim(coalesce(v_item->>'assignee_id', '')), '');
    if v_assignee is not null then
      if p_team_id is not null then
        if not exists (
          select 1 from public.team_members tm
          where tm.team_id = p_team_id and tm.user_id = v_assignee
        ) and not exists (
          select 1 from public.teams t
          where t.id = p_team_id and t.owner_id = v_assignee
        ) then
          v_assignee := null;
        end if;
      elsif v_assignee <> p_owner_id then
        v_assignee := null;
      end if;
    end if;

    insert into public.workspace_tasks (
      project_id, title, description, status, priority, assignee_id, due_date,
      estimate_hours, phase, source, blueprint_ref, position, created_by
    )
    values (
      v_project_id,
      v_item->>'title',
      coalesce(v_item->>'description', ''),
      'todo',
      coalesce(nullif(v_item->>'priority', ''), 'medium'),
      v_assignee,
      case when nullif(trim(coalesce(v_item->>'due_date', '')), '') is not null then (v_item->>'due_date')::date else null end,
      case when nullif(trim(coalesce(v_item->>'estimate_hours', '')), '') is not null then (v_item->>'estimate_hours')::numeric else null end,
      nullif(trim(coalesce(v_item->>'phase', '')), ''),
      'blueprint',
      nullif(trim(coalesce(v_item->>'blueprint_ref', '')), ''),
      coalesce((v_item->>'position')::numeric, v_task_count + 1),
      p_owner_id
    );
    v_task_count := v_task_count + 1;
  end loop;

  -- Documents prefilled from blueprint sections
  for v_item in select * from jsonb_array_elements(coalesce(p_documents, '[]'::jsonb))
  loop
    insert into public.documents (
      project_id, kind, title, content, source_blueprint_section, updated_by, updated_at
    )
    values (
      v_project_id,
      v_item->>'kind',
      v_item->>'title',
      coalesce(v_item->>'content', ''),
      nullif(trim(coalesce(v_item->>'source_blueprint_section', '')), ''),
      p_owner_id,
      v_now
    );
  end loop;

  -- Submission items from template
  for v_item in select * from jsonb_array_elements(coalesce(p_submission_items, '[]'::jsonb))
  loop
    insert into public.submission_items (
      project_id, group_name, title, required, status, source, sort
    )
    values (
      v_project_id,
      v_item->>'group_name',
      v_item->>'title',
      coalesce((v_item->>'required')::boolean, true),
      'open',
      coalesce(nullif(v_item->>'source', ''), 'template'),
      coalesce((v_item->>'sort')::integer, 0)
    );
  end loop;

  -- Judging criteria from Project Validator
  for v_item in select * from jsonb_array_elements(coalesce(p_judging_criteria, '[]'::jsonb))
  loop
    insert into public.judging_criteria (project_id, criterion)
    values (v_project_id, v_item->>'criterion');
  end loop;

  insert into public.activity_events (
    project_id, actor_id, type, entity_type, entity_id, summary
  )
  values (
    v_project_id,
    p_owner_id,
    'project_imported',
    'workspace_project',
    v_project_id::text,
    'Imported project "' || left(trim(p_name), 80) || '" from Technical Blueprint (Rev ' || v_bp.revision || ') with ' || v_task_count || ' tasks.'
  );

  update public.project_blueprints
  set
    status = 'approved',
    approved_revision = v_bp.revision,
    approved_at = v_now,
    linked_project_id = v_central_project_id,
    updated_at = v_now
  where id = p_blueprint_id and user_id = p_owner_id;

  return jsonb_build_object(
    'projectId', v_project_id,
    'centralProjectId', v_central_project_id,
    'taskCount', v_task_count
  );
end;
$$;

-- 11. Atomic RPC: Create Manual Workspace Project
create or replace function public.create_manual_workspace_project(
  p_owner_id text,
  p_team_id uuid,
  p_name text,
  p_hackathon_name text,
  p_submission_deadline timestamptz,
  p_timezone text,
  p_submission_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_project_id uuid;
  v_item jsonb;
  v_now timestamptz := now();
begin
  if p_team_id is not null then
    if not exists (
      select 1 from public.teams t
      where t.id = p_team_id
        and (
          t.owner_id = p_owner_id
          or exists (select 1 from public.team_members tm where tm.team_id = p_team_id and tm.user_id = p_owner_id)
        )
    ) then
      raise exception 'Selected team does not exist or you are not a member.';
    end if;
  end if;

  if not exists (select 1 from public.user_profiles where user_id = p_owner_id) then
    insert into public.user_profiles (user_id, full_name, username)
    values (p_owner_id, 'HackPrep Builder', 'builder')
    on conflict (user_id) do nothing;
  end if;

  insert into public.workspace_projects (
    team_id, owner_id, name, hackathon_name, submission_deadline, timezone, status, created_at, updated_at
  )
  values (
    p_team_id,
    p_owner_id,
    trim(p_name),
    nullif(trim(coalesce(p_hackathon_name, '')), ''),
    p_submission_deadline,
    coalesce(nullif(trim(coalesce(p_timezone, '')), ''), 'UTC'),
    'active',
    v_now,
    v_now
  )
  returning id into v_project_id;

  for v_item in select * from jsonb_array_elements(coalesce(p_submission_items, '[]'::jsonb))
  loop
    insert into public.submission_items (project_id, group_name, title, required, status, source, sort)
    values (
      v_project_id,
      v_item->>'group_name',
      v_item->>'title',
      coalesce((v_item->>'required')::boolean, true),
      'open',
      'template',
      coalesce((v_item->>'sort')::integer, 0)
    );
  end loop;

  insert into public.activity_events (project_id, actor_id, type, entity_type, entity_id, summary)
  values (
    v_project_id,
    p_owner_id,
    'project_created',
    'workspace_project',
    v_project_id::text,
    'Created project "' || left(trim(p_name), 80) || '" manually.'
  );

  return jsonb_build_object('projectId', v_project_id);
end;
$$;

-- 12. Atomic RPC: Selective Blueprint Sync ("Send changes" review dialog)
create or replace function public.apply_blueprint_changes_to_workspace(
  p_project_id uuid,
  p_actor_id text,
  p_new_revision integer,
  p_added_tasks jsonb,
  p_updated_tasks jsonb,
  p_removed_task_ids uuid[]
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wp record;
  v_item jsonb;
  v_added_count integer := 0;
  v_updated_count integer := 0;
  v_removed_count integer := 0;
begin
  select id, team_id, owner_id, blueprint_id
  into v_wp
  from public.workspace_projects
  where id = p_project_id
  for update;

  if not found then
    raise exception 'Workspace project not found.';
  end if;

  if v_wp.owner_id <> p_actor_id and not (
    v_wp.team_id is not null and exists (
      select 1 from public.team_members tm where tm.team_id = v_wp.team_id and tm.user_id = p_actor_id
    )
  ) then
    raise exception 'Unauthorized to sync blueprint changes.';
  end if;

  for v_item in select * from jsonb_array_elements(coalesce(p_added_tasks, '[]'::jsonb))
  loop
    insert into public.workspace_tasks (
      project_id, title, description, status, priority, due_date, phase, source, blueprint_ref, position, created_by
    )
    values (
      p_project_id,
      v_item->>'title',
      coalesce(v_item->>'description', ''),
      'todo',
      coalesce(nullif(v_item->>'priority', ''), 'medium'),
      case when nullif(trim(coalesce(v_item->>'due_date', '')), '') is not null then (v_item->>'due_date')::date else null end,
      nullif(trim(coalesce(v_item->>'phase', '')), ''),
      'blueprint',
      nullif(trim(coalesce(v_item->>'blueprint_ref', '')), ''),
      coalesce((v_item->>'position')::numeric, 100 + v_added_count),
      p_actor_id
    );
    v_added_count := v_added_count + 1;
  end loop;

  for v_item in select * from jsonb_array_elements(coalesce(p_updated_tasks, '[]'::jsonb))
  loop
    update public.workspace_tasks
    set
      title = v_item->>'title',
      phase = nullif(trim(coalesce(v_item->>'phase', '')), ''),
      priority = coalesce(nullif(v_item->>'priority', ''), priority),
      due_date = case when nullif(trim(coalesce(v_item->>'due_date', '')), '') is not null then (v_item->>'due_date')::date else due_date end,
      updated_at = now()
    where id = (v_item->>'task_id')::uuid
      and project_id = p_project_id;
    v_updated_count := v_updated_count + 1;
  end loop;

  if coalesce(array_length(p_removed_task_ids, 1), 0) > 0 then
    delete from public.workspace_tasks
    where project_id = p_project_id
      and id = any(p_removed_task_ids);
    get diagnostics v_removed_count = row_count;
  end if;

  update public.workspace_projects
  set
    blueprint_revision = p_new_revision,
    updated_at = now()
  where id = p_project_id;

  insert into public.activity_events (project_id, actor_id, type, entity_type, entity_id, summary)
  values (
    p_project_id,
    p_actor_id,
    'blueprint_synced',
    'workspace_project',
    p_project_id::text,
    'Synced Blueprint Rev ' || p_new_revision || ' (+' || v_added_count || ' added, ' || v_updated_count || ' updated, -' || v_removed_count || ' removed).'
  );

  return jsonb_build_object(
    'added', v_added_count,
    'updated', v_updated_count,
    'removed', v_removed_count
  );
end;
$$;

-- 13. Enable Supabase Realtime on workspace_tasks, activity_events, and workspace_projects
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.workspace_tasks;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.activity_events;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.workspace_projects;
    exception when duplicate_object then null;
    end;
  end if;
end $$;

-- ============================================================================
-- MIGRATION 0015: Project Workspace Board Enhancements
-- ============================================================================

-- HackPrep Project Workspace Board Enhancements
-- Adds updated_by tracking for Realtime conflict toasts, blocked_reason check, editor role helper, and Realtime for subtasks/comments.

alter table if exists public.workspace_tasks
  add column if not exists updated_by text null references public.user_profiles (user_id) on delete set null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'workspace_tasks_blocked_reason_chk'
  ) then
    alter table public.workspace_tasks
      add constraint workspace_tasks_blocked_reason_chk
      check (not is_blocked or char_length(trim(coalesce(blocked_reason, ''))) > 0);
  end if;
end $$;

create index if not exists workspace_tasks_project_status_pos_idx
  on public.workspace_tasks (project_id, status, position);

-- Viewer-aware editor helper (owner and non-viewer Team Hub members can edit)
create or replace function public.is_project_editor(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_projects wp
    where wp.id = p_project_id
      and (
        wp.owner_id = (select auth.uid()::text)
        or (
          wp.team_id is not null
          and (
            exists (
              select 1 from public.teams t
              where t.id = wp.team_id and t.owner_id = (select auth.uid()::text)
            )
            or exists (
              select 1 from public.team_members tm
              where tm.team_id = wp.team_id
                and tm.user_id = (select auth.uid()::text)
                and lower(coalesce(tm.role, 'member')) <> 'viewer'
            )
          )
        )
      )
  );
$$;

-- Tighten write policies on workspace_tasks, task_subtasks, task_comments to exclude viewer-role accounts
drop policy if exists "Project members manage workspace_tasks" on public.workspace_tasks;
drop policy if exists "Project members read workspace_tasks" on public.workspace_tasks;
create policy "Project members read workspace_tasks"
  on public.workspace_tasks for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors write workspace_tasks" on public.workspace_tasks;
create policy "Project editors write workspace_tasks"
  on public.workspace_tasks for insert to authenticated
  with check (public.is_project_editor(project_id));
drop policy if exists "Project editors update workspace_tasks" on public.workspace_tasks;
create policy "Project editors update workspace_tasks"
  on public.workspace_tasks for update to authenticated
  using (public.is_project_editor(project_id))
  with check (public.is_project_editor(project_id));
drop policy if exists "Project editors delete workspace_tasks" on public.workspace_tasks;
create policy "Project editors delete workspace_tasks"
  on public.workspace_tasks for delete to authenticated
  using (public.is_project_editor(project_id));

drop policy if exists "Project members manage task_subtasks" on public.task_subtasks;
drop policy if exists "Project members read task_subtasks" on public.task_subtasks;
create policy "Project members read task_subtasks"
  on public.task_subtasks for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors write task_subtasks" on public.task_subtasks;
create policy "Project editors write task_subtasks"
  on public.task_subtasks for all to authenticated
  using (public.is_project_editor(project_id))
  with check (public.is_project_editor(project_id));

drop policy if exists "Project members manage task_comments" on public.task_comments;
drop policy if exists "Project members read task_comments" on public.task_comments;
create policy "Project members read task_comments"
  on public.task_comments for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors write task_comments" on public.task_comments;
create policy "Project editors write task_comments"
  on public.task_comments for all to authenticated
  using (public.is_project_editor(project_id))
  with check (public.is_project_editor(project_id));

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.task_subtasks;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.task_comments;
    exception when duplicate_object then null;
    end;
  end if;
end $$;

-- ============================================================================
-- MIGRATION 0016: Project Workspace Overview Aggregates & Availability
-- ============================================================================

-- HackPrep Project Workspace Overview Aggregates & Member Availability
-- Safe & idempotent: builds on 0014 and 0015 without altering existing working structures.

-- 1. Per-project Member Availability (for Team capacity until deadline)
create table if not exists public.workspace_member_availability (
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  user_id text not null default auth.uid()::text references public.user_profiles (user_id) on delete cascade,
  hours_available numeric not null check (hours_available >= 0 and hours_available <= 500),
  updated_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create index if not exists workspace_member_availability_project_idx
  on public.workspace_member_availability (project_id);

alter table public.workspace_member_availability enable row level security;

drop policy if exists "Project members read availability" on public.workspace_member_availability;
create policy "Project members read availability"
  on public.workspace_member_availability for select to authenticated
  using (public.is_project_member(project_id));

drop policy if exists "Project members upsert own availability" on public.workspace_member_availability;
create policy "Project members upsert own availability"
  on public.workspace_member_availability for insert to authenticated
  with check (public.is_project_member(project_id) and user_id = (select auth.uid()::text));

drop policy if exists "Project members update own availability" on public.workspace_member_availability;
create policy "Project members update own availability"
  on public.workspace_member_availability for update to authenticated
  using (public.is_project_member(project_id) and user_id = (select auth.uid()::text))
  with check (public.is_project_member(project_id) and user_id = (select auth.uid()::text));

-- 2. Single-call Overview Aggregate RPC (returns real SQL-computed stats)
create or replace function public.get_workspace_overview_summary(p_project_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid text := (select auth.uid()::text);
  v_tasks jsonb;
  v_capacity jsonb;
  v_submission jsonb;
  v_next_milestone jsonb;
begin
  if v_uid is not null and not public.is_project_member(p_project_id) then
    raise exception 'Not authorized for this project.';
  end if;

  select jsonb_build_object(
    'total', count(*),
    'done', count(*) filter (where status = 'done'),
    'inProgress', count(*) filter (where status = 'in_progress' and not is_blocked),
    'blocked', count(*) filter (where is_blocked and status <> 'done'),
    'todo', count(*) filter (where status = 'todo' and not is_blocked),
    'openEstimateHours', coalesce(sum(estimate_hours) filter (where status <> 'done' and estimate_hours is not null), 0),
    'missingEstimateCount', count(*) filter (where status <> 'done' and estimate_hours is null),
    'overdueCount', count(*) filter (where status <> 'done' and due_date is not null and due_date < current_date),
    'unassignedCount', count(*) filter (where status <> 'done' and assignee_id is null)
  )
  into v_tasks
  from public.workspace_tasks
  where project_id = p_project_id;

  select jsonb_build_object(
    'enteredCount', count(*),
    'totalHours', coalesce(sum(hours_available), 0)
  )
  into v_capacity
  from public.workspace_member_availability
  where project_id = p_project_id;

  select jsonb_build_object(
    'total', count(*),
    'ready', count(*) filter (where status = 'ready'),
    'requiredTotal', count(*) filter (where required),
    'requiredReady', count(*) filter (where required and status = 'ready')
  )
  into v_submission
  from public.submission_items
  where project_id = p_project_id;

  select jsonb_build_object(
    'id', m.id,
    'title', m.title,
    'dueDate', m.due_date,
    'phase', m.phase,
    'taskCount', (
      select count(*) from public.workspace_tasks wt
      where wt.project_id = p_project_id
        and (m.phase is null or wt.phase = m.phase)
    )
  )
  into v_next_milestone
  from public.workspace_milestones m
  where m.project_id = p_project_id and not m.is_completed
  order by m.due_date asc nulls last, m.sort asc
  limit 1;

  return jsonb_build_object(
    'tasks', coalesce(v_tasks, '{}'::jsonb),
    'capacity', coalesce(v_capacity, '{}'::jsonb),
    'submission', coalesce(v_submission, '{}'::jsonb),
    'nextMilestone', v_next_milestone
  );
end;
$$;

-- 3. Enable Realtime on workspace_member_availability
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.workspace_member_availability;
    exception when duplicate_object then null;
    end;
  end if;
end $$;

-- ============================================================================
-- MIGRATION 0017: Project Workspace Docs Enhancements & Realtime
-- ============================================================================

-- HackPrep Project Workspace Docs Enhancements & Realtime
-- Adds linked_task_ids on documents, viewer read-only RLS enforcement, and Realtime for documents/document_versions.

alter table if exists public.documents
  add column if not exists linked_task_ids uuid[] not null default '{}';

drop policy if exists "Project members manage documents" on public.documents;
drop policy if exists "Project members read documents" on public.documents;
create policy "Project members read documents"
  on public.documents for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors write documents" on public.documents;
create policy "Project editors write documents"
  on public.documents for all to authenticated
  using (public.is_project_editor(project_id))
  with check (public.is_project_editor(project_id));

drop policy if exists "Project members manage document_versions" on public.document_versions;
drop policy if exists "Project members read document_versions" on public.document_versions;
create policy "Project members read document_versions"
  on public.document_versions for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors write document_versions" on public.document_versions;
create policy "Project editors write document_versions"
  on public.document_versions for all to authenticated
  using (public.is_project_editor(project_id))
  with check (public.is_project_editor(project_id));

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.documents;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.document_versions;
    exception when duplicate_object then null;
    end;
  end if;
end $$;


-- ============================================================================
-- MIGRATION 0018: Project Workspace Activity & Check-ins Enhancements
-- ============================================================================

alter table if exists public.workspace_member_availability
  alter column hours_available set default 0;

alter table if exists public.workspace_member_availability
  add column if not exists project_focus text not null default '';

alter table if exists public.checkins
  add column if not exists checkin_date date,
  add column if not exists updated_at timestamptz not null default now();

update public.checkins
set checkin_date = (created_at at time zone 'UTC')::date
where checkin_date is null;

alter table if exists public.checkins
  alter column checkin_date set default current_date,
  alter column checkin_date set not null;

delete from public.checkins a
using public.checkins b
where a.project_id = b.project_id
  and a.user_id = b.user_id
  and a.checkin_date = b.checkin_date
  and (a.created_at < b.created_at or (a.created_at = b.created_at and a.id < b.id));

create unique index if not exists checkins_project_user_date_uidx
  on public.checkins (project_id, user_id, checkin_date);

drop policy if exists "Project members manage checkins" on public.checkins;
drop policy if exists "Project members read checkins" on public.checkins;
create policy "Project members read checkins"
  on public.checkins for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors insert own checkins" on public.checkins;
create policy "Project editors insert own checkins"
  on public.checkins for insert to authenticated
  with check (public.is_project_editor(project_id) and user_id = (select auth.uid()::text));
drop policy if exists "Project editors update own checkins" on public.checkins;
create policy "Project editors update own checkins"
  on public.checkins for update to authenticated
  using (public.is_project_editor(project_id) and user_id = (select auth.uid()::text))
  with check (public.is_project_editor(project_id) and user_id = (select auth.uid()::text));

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.checkins;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.activity_events;
    exception when duplicate_object then null;
    end;
  end if;
end $$;


-- ============================================================================
-- MIGRATION 0019: Project Workspace Submission Enhancements & Realtime
-- ============================================================================

alter table if exists public.workspace_projects
  add column if not exists submitted_at timestamptz null;

alter table if exists public.submission_items
  add column if not exists note text not null default '',
  add column if not exists linked_doc_id uuid null references public.documents (id) on delete set null,
  add column if not exists requires_link boolean not null default false;

update public.submission_items
set requires_link = true
where requires_link = false
  and (
    lower(title) like '%repository%'
    or lower(title) like '%demo link%'
    or lower(title) like '%video%'
  );

alter table if exists public.judging_criteria
  add column if not exists linked_doc_id uuid null references public.documents (id) on delete set null;

drop policy if exists "Project members manage submission_items" on public.submission_items;
drop policy if exists "Project members read submission_items" on public.submission_items;
create policy "Project members read submission_items"
  on public.submission_items for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors write submission_items" on public.submission_items;
create policy "Project editors write submission_items"
  on public.submission_items for all to authenticated
  using (public.is_project_editor(project_id))
  with check (public.is_project_editor(project_id));

drop policy if exists "Project members manage judging_criteria" on public.judging_criteria;
drop policy if exists "Project members read judging_criteria" on public.judging_criteria;
create policy "Project members read judging_criteria"
  on public.judging_criteria for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors write judging_criteria" on public.judging_criteria;
create policy "Project editors write judging_criteria"
  on public.judging_criteria for all to authenticated
  using (public.is_project_editor(project_id))
  with check (public.is_project_editor(project_id));

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.submission_items;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.judging_criteria;
    exception when duplicate_object then null;
    end;
  end if;
end $$;


-- ============================================================================
-- MIGRATION 0020: Workspace Setup Status & Schema Cache Reload
-- ============================================================================

create or replace function public.get_workspace_setup_status()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with expected_tables(name) as (
    values
      ('workspace_projects'),
      ('workspace_tasks'),
      ('task_subtasks'),
      ('task_comments'),
      ('workspace_milestones'),
      ('documents'),
      ('document_versions'),
      ('checkins'),
      ('activity_events'),
      ('submission_items'),
      ('judging_criteria'),
      ('workspace_member_availability')
  ),
  expected_functions(name) as (
    values
      ('is_project_member'),
      ('is_project_editor'),
      ('is_project_owner'),
      ('create_workspace_project_from_blueprint'),
      ('create_manual_workspace_project'),
      ('get_workspace_overview_summary')
  ),
  table_status as (
    select
      et.name,
      exists (
        select 1 from pg_tables pt
        where pt.schemaname = 'public' and pt.tablename = et.name
      ) as exists,
      coalesce((
        select pt.rowsecurity from pg_tables pt
        where pt.schemaname = 'public' and pt.tablename = et.name
      ), false) as "rlsEnabled"
    from expected_tables et
  ),
  fn_status as (
    select
      ef.name,
      exists (
        select 1 from pg_proc p
        join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.proname = ef.name
      ) as exists
    from expected_functions ef
  )
  select jsonb_build_object(
    'tables', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'exists', exists, 'rlsEnabled', "rlsEnabled") order by name), '[]'::jsonb) from table_status),
    'functions', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'exists', exists) order by name), '[]'::jsonb) from fn_status)
  );
$$;

grant execute on function public.get_workspace_setup_status() to authenticated;

notify pgrst, 'reload schema';
