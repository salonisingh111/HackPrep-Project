-- HackPrep Technical Blueprint Schema, Revisions, Workspace Integration & Transactional Handoff
-- Safe & idempotent: compatible with both Supabase Auth UUIDs and login_database user IDs.

-- 1. Project Blueprints table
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

drop policy if exists "Users select own project_blueprints" on public.project_blueprints;
create policy "Users select own project_blueprints"
  on public.project_blueprints for select to authenticated
  using (user_id = auth.uid()::text);

drop policy if exists "Users insert own project_blueprints" on public.project_blueprints;
create policy "Users insert own project_blueprints"
  on public.project_blueprints for insert to authenticated
  with check (user_id = auth.uid()::text);

drop policy if exists "Users update own project_blueprints" on public.project_blueprints;
create policy "Users update own project_blueprints"
  on public.project_blueprints for update to authenticated
  using (user_id = auth.uid()::text)
  with check (user_id = auth.uid()::text);

drop policy if exists "Users delete own project_blueprints" on public.project_blueprints;
create policy "Users delete own project_blueprints"
  on public.project_blueprints for delete to authenticated
  using (user_id = auth.uid()::text);

-- 2. Blueprint Revisions history table (ownership via parent project_blueprints)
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

drop policy if exists "Users select own blueprint_revisions" on public.blueprint_revisions;
create policy "Users select own blueprint_revisions"
  on public.blueprint_revisions for select to authenticated
  using (
    exists (
      select 1 from public.project_blueprints pb
      where pb.id = blueprint_id and pb.user_id = auth.uid()::text
    )
  );

drop policy if exists "Users insert own blueprint_revisions" on public.blueprint_revisions;
create policy "Users insert own blueprint_revisions"
  on public.blueprint_revisions for insert to authenticated
  with check (
    exists (
      select 1 from public.project_blueprints pb
      where pb.id = blueprint_id and pb.user_id = auth.uid()::text
    )
  );

drop policy if exists "Users update own blueprint_revisions" on public.blueprint_revisions;
create policy "Users update own blueprint_revisions"
  on public.blueprint_revisions for update to authenticated
  using (
    exists (
      select 1 from public.project_blueprints pb
      where pb.id = blueprint_id and pb.user_id = auth.uid()::text
    )
  )
  with check (
    exists (
      select 1 from public.project_blueprints pb
      where pb.id = blueprint_id and pb.user_id = auth.uid()::text
    )
  );

drop policy if exists "Users delete own blueprint_revisions" on public.blueprint_revisions;
create policy "Users delete own blueprint_revisions"
  on public.blueprint_revisions for delete to authenticated
  using (
    exists (
      select 1 from public.project_blueprints pb
      where pb.id = blueprint_id and pb.user_id = auth.uid()::text
    )
  );

-- 3. Reuse & extend existing Project Workspace tables (projects, workspaces, tasks)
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

-- 4. Atomic Transactional Handoff RPC (all-or-nothing inside PostgreSQL)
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
begin
  select id, user_id, revision, linked_project_id, linked_workspace_id
  into v_bp
  from public.project_blueprints
  where id = p_blueprint_id and user_id = p_user_id
  for update;

  if not found then
    raise exception 'Blueprint not found or unauthorized.';
  end if;

  -- Ensure profile exists for FK on projects/workspaces
  if not exists (select 1 from public.user_profiles where user_id = p_user_id) then
    insert into public.user_profiles (user_id, full_name, username)
    values (p_user_id, 'HackPrep Builder', 'builder')
    on conflict (user_id) do nothing;
  end if;

  if v_bp.linked_project_id is not null and v_bp.linked_workspace_id is not null then
    v_project_id := v_bp.linked_project_id;
    v_workspace_id := v_bp.linked_workspace_id;
  else
    insert into public.projects (owner_id, title, idea_summary, status, source_blueprint_id, updated_at)
    values (
      p_user_id,
      left(trim(p_project_title), 120),
      left(trim(p_idea_summary), 500),
      'Development',
      case when p_keep_linked then p_blueprint_id else null end,
      v_now
    )
    returning id into v_project_id;

    insert into public.workspaces (owner_id, project_id, name, documentation, source_blueprint_id)
    values (
      p_user_id,
      v_project_id,
      left(trim(p_project_title) || ' Workspace', 140),
      '',
      case when p_keep_linked then p_blueprint_id else null end
    )
    returning id into v_workspace_id;
  end if;

  for v_task in select * from jsonb_array_elements(coalesce(p_tasks, '[]'::jsonb))
  loop
    insert into public.tasks (
      workspace_id,
      assignee_id,
      title,
      status,
      priority,
      due_at,
      blueprint_id,
      phase,
      assignee_label,
      source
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
