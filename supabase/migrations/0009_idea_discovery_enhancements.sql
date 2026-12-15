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

drop policy if exists "Users select own idea_discovery_drafts" on public.idea_discovery_drafts;
create policy "Users select own idea_discovery_drafts"
  on public.idea_discovery_drafts for select to authenticated
  using (user_id = auth.uid()::text);

drop policy if exists "Users insert own idea_discovery_drafts" on public.idea_discovery_drafts;
create policy "Users insert own idea_discovery_drafts"
  on public.idea_discovery_drafts for insert to authenticated
  with check (user_id = auth.uid()::text);

drop policy if exists "Users update own idea_discovery_drafts" on public.idea_discovery_drafts;
create policy "Users update own idea_discovery_drafts"
  on public.idea_discovery_drafts for update to authenticated
  using (user_id = auth.uid()::text)
  with check (user_id = auth.uid()::text);

drop policy if exists "Users delete own idea_discovery_drafts" on public.idea_discovery_drafts;
create policy "Users delete own idea_discovery_drafts"
  on public.idea_discovery_drafts for delete to authenticated
  using (user_id = auth.uid()::text);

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
