-- HackPrep Project Validator Persistence Table
-- Stores validated project briefs and structured AI feasibility/risk reports per user.

create table if not exists public.project_validations (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default auth.uid()::text,
  source_idea_id text,
  project_name text not null,
  project_domain text not null,
  input jsonb not null,
  report jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists project_validations_user_created_idx
  on public.project_validations (user_id, created_at desc);

alter table public.project_validations enable row level security;

drop policy if exists "Users select own project_validations" on public.project_validations;
create policy "Users select own project_validations"
  on public.project_validations for select to authenticated
  using (user_id = auth.uid()::text);

drop policy if exists "Users insert own project_validations" on public.project_validations;
create policy "Users insert own project_validations"
  on public.project_validations for insert to authenticated
  with check (user_id = auth.uid()::text);

drop policy if exists "Users delete own project_validations" on public.project_validations;
create policy "Users delete own project_validations"
  on public.project_validations for delete to authenticated
  using (user_id = auth.uid()::text);
