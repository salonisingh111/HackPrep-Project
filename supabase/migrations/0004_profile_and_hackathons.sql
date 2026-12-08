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

drop policy if exists "Users manage own user_profiles" on public.user_profiles;
create policy "Users manage own user_profiles"
  on public.user_profiles for all to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

drop policy if exists "Users manage own user_skills" on public.user_skills;
create policy "Users manage own user_skills"
  on public.user_skills for all to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

drop policy if exists "Users manage own user_interests" on public.user_interests;
create policy "Users manage own user_interests"
  on public.user_interests for all to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

drop policy if exists "Users manage own hackathon_participations" on public.hackathon_participations;
create policy "Users manage own hackathon_participations"
  on public.hackathon_participations for all to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

drop policy if exists "Users manage own hackathon_achievements" on public.hackathon_achievements;
create policy "Users manage own hackathon_achievements"
  on public.hackathon_achievements for all to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

drop policy if exists "Users manage own hackathon_preparations" on public.hackathon_preparations;
create policy "Users manage own hackathon_preparations"
  on public.hackathon_preparations for all to authenticated
  using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

-- Public avatar storage bucket (run once)
insert into storage.buckets (id, name, public)
values ('profile-avatars', 'profile-avatars', true)
on conflict (id) do nothing;
