-- HackPrep Central Project Anchor & Cross-Module Foreign Keys
-- Connects Idea Discovery -> Project Validator -> Technical Blueprint -> Project Workspace
-- using one central public.projects record per user project without duplicate records.
-- Safe & idempotent: compatible with migrations 0001 through 0012.

-- 1. Extend public.projects with central domain, problem, solution, and stage backlinks
alter table if exists public.projects
  add column if not exists domain text not null default '',
  add column if not exists problem_statement text not null default '',
  add column if not exists proposed_solution text not null default '',
  add column if not exists target_users text not null default '',
  add column if not exists saved_idea_id uuid null references public.saved_ideas (id) on delete set null,
  add column if not exists source_validation_id uuid null references public.project_validations (id) on delete set null;

create index if not exists projects_saved_idea_idx
  on public.projects (saved_idea_id);

create index if not exists projects_source_validation_idx
  on public.projects (source_validation_id);

create index if not exists projects_source_blueprint_idx
  on public.projects (source_blueprint_id);

-- 2. Link saved_ideas and project_validations to the central public.projects record
alter table if exists public.saved_ideas
  add column if not exists project_id uuid null references public.projects (id) on delete set null;

create index if not exists saved_ideas_project_idx
  on public.saved_ideas (project_id);

alter table if exists public.project_validations
  add column if not exists project_id uuid null references public.projects (id) on delete set null;

create index if not exists project_validations_project_idx
  on public.project_validations (project_id);

create index if not exists project_blueprints_linked_project_idx
  on public.project_blueprints (linked_project_id);

create index if not exists workspaces_project_idx
  on public.workspaces (project_id);

-- 3. Upgrade atomic Workspace handoff RPC to REUSE the central project & workspace record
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

  -- Ensure profile exists for FK on projects/workspaces
  if not exists (select 1 from public.user_profiles where user_id = p_user_id) then
    insert into public.user_profiles (user_id, full_name, username)
    values (p_user_id, 'HackPrep Builder', 'builder')
    on conflict (user_id) do nothing;
  end if;

  -- Resolve existing central project before creating a new one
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

  -- Resolve or create workspace attached to the same central project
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

  -- Keep upstream Idea Discovery & Validator records pointed at the same central project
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
