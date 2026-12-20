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
