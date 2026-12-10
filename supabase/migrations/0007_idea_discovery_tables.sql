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
drop policy if exists "Users select own idea_requests" on public.idea_requests;
create policy "Users select own idea_requests"
  on public.idea_requests for select to authenticated using (user_id = auth.uid()::text);

drop policy if exists "Users insert own idea_requests" on public.idea_requests;
create policy "Users insert own idea_requests"
  on public.idea_requests for insert to authenticated with check (user_id = auth.uid()::text);

drop policy if exists "Users update own idea_requests" on public.idea_requests;
create policy "Users update own idea_requests"
  on public.idea_requests for update to authenticated
  using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

drop policy if exists "Users delete own idea_requests" on public.idea_requests;
create policy "Users delete own idea_requests"
  on public.idea_requests for delete to authenticated using (user_id = auth.uid()::text);

-- generated_ideas RLS
drop policy if exists "Users select own generated_ideas" on public.generated_ideas;
create policy "Users select own generated_ideas"
  on public.generated_ideas for select to authenticated using (user_id = auth.uid()::text);

drop policy if exists "Users insert own generated_ideas" on public.generated_ideas;
create policy "Users insert own generated_ideas"
  on public.generated_ideas for insert to authenticated with check (user_id = auth.uid()::text);

drop policy if exists "Users update own generated_ideas" on public.generated_ideas;
create policy "Users update own generated_ideas"
  on public.generated_ideas for update to authenticated
  using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

drop policy if exists "Users delete own generated_ideas" on public.generated_ideas;
create policy "Users delete own generated_ideas"
  on public.generated_ideas for delete to authenticated using (user_id = auth.uid()::text);

-- saved_ideas RLS (idempotent ensure)
drop policy if exists "Users select only their own saved ideas" on public.saved_ideas;
create policy "Users select only their own saved ideas"
  on public.saved_ideas for select to authenticated using (user_id = auth.uid()::text);

drop policy if exists "Users insert only their own saved ideas" on public.saved_ideas;
create policy "Users insert only their own saved ideas"
  on public.saved_ideas for insert to authenticated with check (user_id = auth.uid()::text);

drop policy if exists "Users update only their own saved ideas" on public.saved_ideas;
create policy "Users update only their own saved ideas"
  on public.saved_ideas for update to authenticated
  using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);

drop policy if exists "Users delete only their own saved ideas" on public.saved_ideas;
create policy "Users delete only their own saved ideas"
  on public.saved_ideas for delete to authenticated using (user_id = auth.uid()::text);
