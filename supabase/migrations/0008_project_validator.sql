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

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validations' and policyname = 'Users select own project_validations') then
    create policy "Users select own project_validations" on public.project_validations for select to authenticated using (user_id = auth.uid()::text);
  end if;
end $$;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validations' and policyname = 'Users insert own project_validations') then
    create policy "Users insert own project_validations" on public.project_validations for insert to authenticated with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validations' and policyname = 'Users update own project_validations') then
    create policy "Users update own project_validations" on public.project_validations for update to authenticated using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validations' and policyname = 'Users delete own project_validations') then
    create policy "Users delete own project_validations" on public.project_validations for delete to authenticated using (user_id = auth.uid()::text);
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

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validation_revisions' and policyname = 'Users select own project_validation_revisions') then
    create policy "Users select own project_validation_revisions" on public.project_validation_revisions for select to authenticated using (user_id = auth.uid()::text);
  end if;
end $$;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validation_revisions' and policyname = 'Users insert own project_validation_revisions') then
    create policy "Users insert own project_validation_revisions"
      on public.project_validation_revisions for insert to authenticated
      with check (
        user_id = auth.uid()::text
        and exists (
          select 1 from public.project_validations pv
          where pv.id = validation_id and pv.user_id = auth.uid()::text
        )
      );
  end if;
end $$;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validation_revisions' and policyname = 'Users update own project_validation_revisions') then
    create policy "Users update own project_validation_revisions"
      on public.project_validation_revisions for update to authenticated
      using (user_id = auth.uid()::text)
      with check (user_id = auth.uid()::text);
  end if;
end $$;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_validation_revisions' and policyname = 'Users delete own project_validation_revisions') then
    create policy "Users delete own project_validation_revisions"
      on public.project_validation_revisions for delete to authenticated
      using (user_id = auth.uid()::text);
  end if;
end $$;
