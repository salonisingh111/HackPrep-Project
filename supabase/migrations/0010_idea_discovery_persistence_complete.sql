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

drop policy if exists "Users select own idea_comparisons" on public.idea_comparisons;
create policy "Users select own idea_comparisons"
  on public.idea_comparisons for select to authenticated
  using (user_id = auth.uid()::text);

drop policy if exists "Users insert own idea_comparisons" on public.idea_comparisons;
create policy "Users insert own idea_comparisons"
  on public.idea_comparisons for insert to authenticated
  with check (user_id = auth.uid()::text);

drop policy if exists "Users update own idea_comparisons" on public.idea_comparisons;
create policy "Users update own idea_comparisons"
  on public.idea_comparisons for update to authenticated
  using (user_id = auth.uid()::text)
  with check (user_id = auth.uid()::text);

drop policy if exists "Users delete own idea_comparisons" on public.idea_comparisons;
create policy "Users delete own idea_comparisons"
  on public.idea_comparisons for delete to authenticated
  using (user_id = auth.uid()::text);
