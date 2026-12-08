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

drop policy if exists "Users manage own user_settings" on public.user_settings;
create policy "Users manage own user_settings"
  on public.user_settings for all to authenticated
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

-- Extend user_profiles with granular privacy & discovery flags
alter table if exists public.user_profiles
  add column if not exists allow_discovery boolean not null default true,
  add column if not exists show_skills boolean not null default true,
  add column if not exists show_achievements boolean not null default true,
  add column if not exists show_collaboration_availability boolean not null default true;

-- Restrict public discovery policy: only opted-in profiles are readable, never expose email from client queries.
drop policy if exists "Public discovery of opted-in user_profiles" on public.user_profiles;
create policy "Public discovery of opted-in user_profiles"
  on public.user_profiles for select to authenticated
  using (is_public = true and allow_discovery = true);

create index if not exists user_profiles_public_discovery_idx
  on public.user_profiles (is_public, allow_discovery)
  where is_public = true and allow_discovery = true;
