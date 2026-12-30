-- HackPrep Project Workspace Combined Setup (0014 -> 0020)
-- Safe & idempotent: run once in Supabase SQL Editor.

-- ============================================================================
-- FILE: supabase\migrations\0014_project_workspace_foundation.sql
-- ============================================================================

-- HackPrep Project Workspace Foundation Schema, RLS, Team Hub Triggers & Atomic Blueprint Import RPC
-- Safe & idempotent: compatible with migrations 0001 through 0013 without modifying or breaking existing tables.

-- 1. Core Workspace Projects table
create table if not exists public.workspace_projects (
  id uuid primary key default gen_random_uuid(),
  team_id uuid null references public.teams (id) on delete set null,
  owner_id text not null default auth.uid()::text references public.user_profiles (user_id) on delete cascade,
  central_project_id uuid null references public.projects (id) on delete set null,
  blueprint_id uuid null references public.project_blueprints (id) on delete set null,
  blueprint_revision integer null,
  validation_id uuid null references public.project_validations (id) on delete set null,
  name text not null check (char_length(trim(name)) >= 2),
  hackathon_name text null,
  submission_deadline timestamptz null,
  timezone text not null default 'UTC',
  status text not null default 'active' check (status in ('active', 'submitted', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists workspace_projects_owner_status_idx
  on public.workspace_projects (owner_id, status, updated_at desc);

create index if not exists workspace_projects_team_status_idx
  on public.workspace_projects (team_id, status)
  where team_id is not null;

create index if not exists workspace_projects_blueprint_rev_idx
  on public.workspace_projects (blueprint_id, blueprint_revision)
  where blueprint_id is not null;

-- 2. Membership & Ownership SQL Helper Functions (built on Team Hub tables)
create or replace function public.is_project_member(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_projects wp
    where wp.id = p_project_id
      and (
        wp.owner_id = (select auth.uid()::text)
        or (
          wp.team_id is not null
          and (
            exists (
              select 1 from public.team_members tm
              where tm.team_id = wp.team_id and tm.user_id = (select auth.uid()::text)
            )
            or exists (
              select 1 from public.teams t
              where t.id = wp.team_id and t.owner_id = (select auth.uid()::text)
            )
          )
        )
      )
  );
$$;

create or replace function public.is_project_owner(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_projects wp
    where wp.id = p_project_id
      and wp.owner_id = (select auth.uid()::text)
  );
$$;

-- 3. Workspace Tasks, Subtasks & Comments
create table if not exists public.workspace_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 1),
  description text not null default '',
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  assignee_id text null references public.user_profiles (user_id) on delete set null,
  due_date date null,
  estimate_hours numeric null,
  labels text[] not null default '{}',
  is_blocked boolean not null default false,
  blocked_reason text null,
  phase text null,
  source text not null default 'manual' check (source in ('blueprint', 'manual')),
  blueprint_ref text null,
  position numeric not null default 0,
  created_by text not null default auth.uid()::text references public.user_profiles (user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz null
);

create index if not exists workspace_tasks_project_status_idx
  on public.workspace_tasks (project_id, status);

create index if not exists workspace_tasks_project_due_idx
  on public.workspace_tasks (project_id, due_date);

create index if not exists workspace_tasks_project_created_idx
  on public.workspace_tasks (project_id, created_at desc);

create table if not exists public.task_subtasks (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.workspace_tasks (id) on delete cascade,
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 1),
  done boolean not null default false,
  position numeric not null default 0
);

create index if not exists task_subtasks_task_pos_idx
  on public.task_subtasks (task_id, position);

create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.workspace_tasks (id) on delete cascade,
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  author_id text not null default auth.uid()::text references public.user_profiles (user_id) on delete cascade,
  body text not null check (char_length(trim(body)) >= 1),
  created_at timestamptz not null default now()
);

create index if not exists task_comments_project_created_idx
  on public.task_comments (project_id, created_at desc);

-- 4. Workspace Milestones (separate from legacy public.milestones)
create table if not exists public.workspace_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 1),
  due_date date null,
  phase text null,
  sort integer not null default 0,
  is_completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists workspace_milestones_project_due_idx
  on public.workspace_milestones (project_id, due_date, sort);

-- 5. Documents & Document Versions
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  kind text not null check (kind in ('problem', 'solution', 'features', 'architecture', 'team_responsibilities', 'decision_log', 'custom')),
  title text not null check (char_length(trim(title)) >= 1),
  content text not null default '',
  source_blueprint_section text null,
  updated_by text not null default auth.uid()::text references public.user_profiles (user_id) on delete set null,
  updated_at timestamptz not null default now()
);

create index if not exists documents_project_updated_idx
  on public.documents (project_id, updated_at desc);

create table if not exists public.document_versions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents (id) on delete cascade,
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  content text not null default '',
  saved_by text not null default auth.uid()::text references public.user_profiles (user_id) on delete set null,
  saved_at timestamptz not null default now()
);

create index if not exists document_versions_doc_saved_idx
  on public.document_versions (document_id, saved_at desc);

-- 6. Check-ins & Activity Events
create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  user_id text not null default auth.uid()::text references public.user_profiles (user_id) on delete cascade,
  did text not null check (char_length(trim(did)) >= 1),
  next text not null check (char_length(trim(next)) >= 1),
  blockers text null,
  created_at timestamptz not null default now()
);

create index if not exists checkins_project_created_idx
  on public.checkins (project_id, created_at desc);

create table if not exists public.activity_events (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  actor_id text not null default auth.uid()::text references public.user_profiles (user_id) on delete set null,
  type text not null,
  entity_type text not null,
  entity_id text null,
  summary text not null,
  created_at timestamptz not null default now()
);

create index if not exists activity_events_project_created_idx
  on public.activity_events (project_id, created_at desc);

-- 7. Submission Items & Judging Criteria
create table if not exists public.submission_items (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  group_name text not null,
  title text not null check (char_length(trim(title)) >= 1),
  required boolean not null default true,
  status text not null default 'open' check (status in ('open', 'ready')),
  owner_id text null references public.user_profiles (user_id) on delete set null,
  link text null,
  source text null,
  sort integer not null default 0
);

create index if not exists submission_items_project_status_idx
  on public.submission_items (project_id, status, sort);

create table if not exists public.judging_criteria (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  criterion text not null check (char_length(trim(criterion)) >= 1),
  submission_item_id uuid null references public.submission_items (id) on delete set null
);

create index if not exists judging_criteria_project_idx
  on public.judging_criteria (project_id);

-- 8. Row Level Security across all Workspace tables
alter table public.workspace_projects enable row level security;
alter table public.workspace_tasks enable row level security;
alter table public.task_subtasks enable row level security;
alter table public.task_comments enable row level security;
alter table public.workspace_milestones enable row level security;
alter table public.documents enable row level security;
alter table public.document_versions enable row level security;
alter table public.checkins enable row level security;
alter table public.activity_events enable row level security;
alter table public.submission_items enable row level security;
alter table public.judging_criteria enable row level security;

-- workspace_projects policies (owner only for settings, deadline, archive, delete; members can read)
drop policy if exists "Project members view workspace_projects" on public.workspace_projects;
create policy "Project members view workspace_projects"
  on public.workspace_projects for select to authenticated
  using (public.is_project_member(id));

drop policy if exists "Owners insert workspace_projects" on public.workspace_projects;
create policy "Owners insert workspace_projects"
  on public.workspace_projects for insert to authenticated
  with check (
    owner_id = (select auth.uid()::text)
    and (
      team_id is null
      or exists (
        select 1 from public.teams t
        where t.id = team_id
          and (
            t.owner_id = (select auth.uid()::text)
            or exists (
              select 1 from public.team_members tm
              where tm.team_id = t.id and tm.user_id = (select auth.uid()::text)
            )
          )
      )
    )
  );

drop policy if exists "Only owner updates workspace_projects" on public.workspace_projects;
create policy "Only owner updates workspace_projects"
  on public.workspace_projects for update to authenticated
  using (public.is_project_owner(id))
  with check (public.is_project_owner(id));

drop policy if exists "Only owner deletes workspace_projects" on public.workspace_projects;
create policy "Only owner deletes workspace_projects"
  on public.workspace_projects for delete to authenticated
  using (public.is_project_owner(id));

-- Child table RLS policies (project members read and write via is_project_member)
drop policy if exists "Project members manage workspace_tasks" on public.workspace_tasks;
create policy "Project members manage workspace_tasks"
  on public.workspace_tasks for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage task_subtasks" on public.task_subtasks;
create policy "Project members manage task_subtasks"
  on public.task_subtasks for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage task_comments" on public.task_comments;
create policy "Project members manage task_comments"
  on public.task_comments for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage workspace_milestones" on public.workspace_milestones;
create policy "Project members manage workspace_milestones"
  on public.workspace_milestones for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage documents" on public.documents;
create policy "Project members manage documents"
  on public.documents for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage document_versions" on public.document_versions;
create policy "Project members manage document_versions"
  on public.document_versions for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage checkins" on public.checkins;
create policy "Project members manage checkins"
  on public.checkins for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage activity_events" on public.activity_events;
create policy "Project members manage activity_events"
  on public.activity_events for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage submission_items" on public.submission_items;
create policy "Project members manage submission_items"
  on public.submission_items for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

drop policy if exists "Project members manage judging_criteria" on public.judging_criteria;
create policy "Project members manage judging_criteria"
  on public.judging_criteria for all to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

-- 9. Team Hub Member Removal Trigger: unassigns open tasks automatically
create or replace function public.unassign_removed_team_member_tasks()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.workspace_tasks wt
  set assignee_id = null,
      updated_at = now()
  from public.workspace_projects wp
  where wt.project_id = wp.id
    and wp.team_id = old.team_id
    and wt.assignee_id = old.user_id
    and wt.status in ('todo', 'in_progress');

  update public.submission_items si
  set owner_id = null
  from public.workspace_projects wp
  where si.project_id = wp.id
    and wp.team_id = old.team_id
    and si.owner_id = old.user_id
    and si.status = 'open';

  return old;
end;
$$;

drop trigger if exists trg_unassign_removed_team_member_tasks on public.team_members;
create trigger trg_unassign_removed_team_member_tasks
  after delete on public.team_members
  for each row
  execute function public.unassign_removed_team_member_tasks();

-- 10. Atomic Transactional RPC: Create Workspace Project from Technical Blueprint (All-or-Nothing)
create or replace function public.create_workspace_project_from_blueprint(
  p_owner_id text,
  p_team_id uuid,
  p_blueprint_id uuid,
  p_name text,
  p_hackathon_name text,
  p_submission_deadline timestamptz,
  p_timezone text,
  p_allow_duplicate boolean,
  p_milestones jsonb,
  p_tasks jsonb,
  p_documents jsonb,
  p_submission_items jsonb,
  p_judging_criteria jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_bp record;
  v_existing_id uuid;
  v_central_project_id uuid;
  v_project_id uuid;
  v_item jsonb;
  v_assignee text;
  v_task_count integer := 0;
  v_now timestamptz := now();
begin
  select id, user_id, revision, source_validation_id, source_idea_id, linked_project_id
  into v_bp
  from public.project_blueprints
  where id = p_blueprint_id and user_id = p_owner_id
  for update;

  if not found then
    raise exception 'Blueprint not found or unauthorized.';
  end if;

  if p_team_id is not null then
    if not exists (
      select 1 from public.teams t
      where t.id = p_team_id
        and (
          t.owner_id = p_owner_id
          or exists (
            select 1 from public.team_members tm
            where tm.team_id = p_team_id and tm.user_id = p_owner_id
          )
        )
    ) then
      raise exception 'Selected team does not exist or you are not a member.';
    end if;
  end if;

  if not coalesce(p_allow_duplicate, false) then
    select id into v_existing_id
    from public.workspace_projects
    where blueprint_id = p_blueprint_id
      and blueprint_revision = v_bp.revision
      and status = 'active'
      and owner_id = p_owner_id
    limit 1;

    if v_existing_id is not null then
      raise exception 'DUPLICATE_BLUEPRINT_PROJECT:%', v_existing_id;
    end if;
  end if;

  if not exists (select 1 from public.user_profiles where user_id = p_owner_id) then
    insert into public.user_profiles (user_id, full_name, username)
    values (p_owner_id, 'HackPrep Builder', 'builder')
    on conflict (user_id) do nothing;
  end if;

  v_central_project_id := v_bp.linked_project_id;
  if v_central_project_id is null then
    insert into public.projects (
      owner_id, title, status, saved_idea_id, source_validation_id, source_blueprint_id, updated_at
    )
    values (
      p_owner_id,
      left(trim(p_name), 120),
      'Development',
      v_bp.source_idea_id,
      v_bp.source_validation_id,
      p_blueprint_id,
      v_now
    )
    returning id into v_central_project_id;
  end if;

  insert into public.workspace_projects (
    team_id, owner_id, central_project_id, blueprint_id, blueprint_revision, validation_id,
    name, hackathon_name, submission_deadline, timezone, status, created_at, updated_at
  )
  values (
    p_team_id,
    p_owner_id,
    v_central_project_id,
    p_blueprint_id,
    v_bp.revision,
    v_bp.source_validation_id,
    trim(p_name),
    nullif(trim(coalesce(p_hackathon_name, '')), ''),
    p_submission_deadline,
    coalesce(nullif(trim(coalesce(p_timezone, '')), ''), 'UTC'),
    'active',
    v_now,
    v_now
  )
  returning id into v_project_id;

  -- Milestones from blueprint roadmap phases
  for v_item in select * from jsonb_array_elements(coalesce(p_milestones, '[]'::jsonb))
  loop
    insert into public.workspace_milestones (project_id, title, due_date, phase, sort)
    values (
      v_project_id,
      v_item->>'title',
      case when nullif(trim(coalesce(v_item->>'due_date', '')), '') is not null then (v_item->>'due_date')::date else null end,
      nullif(trim(coalesce(v_item->>'phase', '')), ''),
      coalesce((v_item->>'sort')::integer, 0)
    );
  end loop;

  -- Tasks from blueprint roadmap tasks (assignees verified against real Team Hub members)
  for v_item in select * from jsonb_array_elements(coalesce(p_tasks, '[]'::jsonb))
  loop
    v_assignee := nullif(trim(coalesce(v_item->>'assignee_id', '')), '');
    if v_assignee is not null then
      if p_team_id is not null then
        if not exists (
          select 1 from public.team_members tm
          where tm.team_id = p_team_id and tm.user_id = v_assignee
        ) and not exists (
          select 1 from public.teams t
          where t.id = p_team_id and t.owner_id = v_assignee
        ) then
          v_assignee := null;
        end if;
      elsif v_assignee <> p_owner_id then
        v_assignee := null;
      end if;
    end if;

    insert into public.workspace_tasks (
      project_id, title, description, status, priority, assignee_id, due_date,
      estimate_hours, phase, source, blueprint_ref, position, created_by
    )
    values (
      v_project_id,
      v_item->>'title',
      coalesce(v_item->>'description', ''),
      'todo',
      coalesce(nullif(v_item->>'priority', ''), 'medium'),
      v_assignee,
      case when nullif(trim(coalesce(v_item->>'due_date', '')), '') is not null then (v_item->>'due_date')::date else null end,
      case when nullif(trim(coalesce(v_item->>'estimate_hours', '')), '') is not null then (v_item->>'estimate_hours')::numeric else null end,
      nullif(trim(coalesce(v_item->>'phase', '')), ''),
      'blueprint',
      nullif(trim(coalesce(v_item->>'blueprint_ref', '')), ''),
      coalesce((v_item->>'position')::numeric, v_task_count + 1),
      p_owner_id
    );
    v_task_count := v_task_count + 1;
  end loop;

  -- Documents prefilled from blueprint sections
  for v_item in select * from jsonb_array_elements(coalesce(p_documents, '[]'::jsonb))
  loop
    insert into public.documents (
      project_id, kind, title, content, source_blueprint_section, updated_by, updated_at
    )
    values (
      v_project_id,
      v_item->>'kind',
      v_item->>'title',
      coalesce(v_item->>'content', ''),
      nullif(trim(coalesce(v_item->>'source_blueprint_section', '')), ''),
      p_owner_id,
      v_now
    );
  end loop;

  -- Submission items from template
  for v_item in select * from jsonb_array_elements(coalesce(p_submission_items, '[]'::jsonb))
  loop
    insert into public.submission_items (
      project_id, group_name, title, required, status, source, sort
    )
    values (
      v_project_id,
      v_item->>'group_name',
      v_item->>'title',
      coalesce((v_item->>'required')::boolean, true),
      'open',
      coalesce(nullif(v_item->>'source', ''), 'template'),
      coalesce((v_item->>'sort')::integer, 0)
    );
  end loop;

  -- Judging criteria from Project Validator
  for v_item in select * from jsonb_array_elements(coalesce(p_judging_criteria, '[]'::jsonb))
  loop
    insert into public.judging_criteria (project_id, criterion)
    values (v_project_id, v_item->>'criterion');
  end loop;

  insert into public.activity_events (
    project_id, actor_id, type, entity_type, entity_id, summary
  )
  values (
    v_project_id,
    p_owner_id,
    'project_imported',
    'workspace_project',
    v_project_id::text,
    'Imported project "' || left(trim(p_name), 80) || '" from Technical Blueprint (Rev ' || v_bp.revision || ') with ' || v_task_count || ' tasks.'
  );

  update public.project_blueprints
  set
    status = 'approved',
    approved_revision = v_bp.revision,
    approved_at = v_now,
    linked_project_id = v_central_project_id,
    updated_at = v_now
  where id = p_blueprint_id and user_id = p_owner_id;

  return jsonb_build_object(
    'projectId', v_project_id,
    'centralProjectId', v_central_project_id,
    'taskCount', v_task_count
  );
end;
$$;

-- 11. Atomic RPC: Create Manual Workspace Project
create or replace function public.create_manual_workspace_project(
  p_owner_id text,
  p_team_id uuid,
  p_name text,
  p_hackathon_name text,
  p_submission_deadline timestamptz,
  p_timezone text,
  p_submission_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_project_id uuid;
  v_item jsonb;
  v_now timestamptz := now();
begin
  if p_team_id is not null then
    if not exists (
      select 1 from public.teams t
      where t.id = p_team_id
        and (
          t.owner_id = p_owner_id
          or exists (select 1 from public.team_members tm where tm.team_id = p_team_id and tm.user_id = p_owner_id)
        )
    ) then
      raise exception 'Selected team does not exist or you are not a member.';
    end if;
  end if;

  if not exists (select 1 from public.user_profiles where user_id = p_owner_id) then
    insert into public.user_profiles (user_id, full_name, username)
    values (p_owner_id, 'HackPrep Builder', 'builder')
    on conflict (user_id) do nothing;
  end if;

  insert into public.workspace_projects (
    team_id, owner_id, name, hackathon_name, submission_deadline, timezone, status, created_at, updated_at
  )
  values (
    p_team_id,
    p_owner_id,
    trim(p_name),
    nullif(trim(coalesce(p_hackathon_name, '')), ''),
    p_submission_deadline,
    coalesce(nullif(trim(coalesce(p_timezone, '')), ''), 'UTC'),
    'active',
    v_now,
    v_now
  )
  returning id into v_project_id;

  for v_item in select * from jsonb_array_elements(coalesce(p_submission_items, '[]'::jsonb))
  loop
    insert into public.submission_items (project_id, group_name, title, required, status, source, sort)
    values (
      v_project_id,
      v_item->>'group_name',
      v_item->>'title',
      coalesce((v_item->>'required')::boolean, true),
      'open',
      'template',
      coalesce((v_item->>'sort')::integer, 0)
    );
  end loop;

  insert into public.activity_events (project_id, actor_id, type, entity_type, entity_id, summary)
  values (
    v_project_id,
    p_owner_id,
    'project_created',
    'workspace_project',
    v_project_id::text,
    'Created project "' || left(trim(p_name), 80) || '" manually.'
  );

  return jsonb_build_object('projectId', v_project_id);
end;
$$;

-- 12. Atomic RPC: Selective Blueprint Sync ("Send changes" review dialog)
create or replace function public.apply_blueprint_changes_to_workspace(
  p_project_id uuid,
  p_actor_id text,
  p_new_revision integer,
  p_added_tasks jsonb,
  p_updated_tasks jsonb,
  p_removed_task_ids uuid[]
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wp record;
  v_item jsonb;
  v_added_count integer := 0;
  v_updated_count integer := 0;
  v_removed_count integer := 0;
begin
  select id, team_id, owner_id, blueprint_id
  into v_wp
  from public.workspace_projects
  where id = p_project_id
  for update;

  if not found then
    raise exception 'Workspace project not found.';
  end if;

  if v_wp.owner_id <> p_actor_id and not (
    v_wp.team_id is not null and exists (
      select 1 from public.team_members tm where tm.team_id = v_wp.team_id and tm.user_id = p_actor_id
    )
  ) then
    raise exception 'Unauthorized to sync blueprint changes.';
  end if;

  for v_item in select * from jsonb_array_elements(coalesce(p_added_tasks, '[]'::jsonb))
  loop
    insert into public.workspace_tasks (
      project_id, title, description, status, priority, due_date, phase, source, blueprint_ref, position, created_by
    )
    values (
      p_project_id,
      v_item->>'title',
      coalesce(v_item->>'description', ''),
      'todo',
      coalesce(nullif(v_item->>'priority', ''), 'medium'),
      case when nullif(trim(coalesce(v_item->>'due_date', '')), '') is not null then (v_item->>'due_date')::date else null end,
      nullif(trim(coalesce(v_item->>'phase', '')), ''),
      'blueprint',
      nullif(trim(coalesce(v_item->>'blueprint_ref', '')), ''),
      coalesce((v_item->>'position')::numeric, 100 + v_added_count),
      p_actor_id
    );
    v_added_count := v_added_count + 1;
  end loop;

  for v_item in select * from jsonb_array_elements(coalesce(p_updated_tasks, '[]'::jsonb))
  loop
    update public.workspace_tasks
    set
      title = v_item->>'title',
      phase = nullif(trim(coalesce(v_item->>'phase', '')), ''),
      priority = coalesce(nullif(v_item->>'priority', ''), priority),
      due_date = case when nullif(trim(coalesce(v_item->>'due_date', '')), '') is not null then (v_item->>'due_date')::date else due_date end,
      updated_at = now()
    where id = (v_item->>'task_id')::uuid
      and project_id = p_project_id;
    v_updated_count := v_updated_count + 1;
  end loop;

  if coalesce(array_length(p_removed_task_ids, 1), 0) > 0 then
    delete from public.workspace_tasks
    where project_id = p_project_id
      and id = any(p_removed_task_ids);
    get diagnostics v_removed_count = row_count;
  end if;

  update public.workspace_projects
  set
    blueprint_revision = p_new_revision,
    updated_at = now()
  where id = p_project_id;

  insert into public.activity_events (project_id, actor_id, type, entity_type, entity_id, summary)
  values (
    p_project_id,
    p_actor_id,
    'blueprint_synced',
    'workspace_project',
    p_project_id::text,
    'Synced Blueprint Rev ' || p_new_revision || ' (+' || v_added_count || ' added, ' || v_updated_count || ' updated, -' || v_removed_count || ' removed).'
  );

  return jsonb_build_object(
    'added', v_added_count,
    'updated', v_updated_count,
    'removed', v_removed_count
  );
end;
$$;

-- 13. Enable Supabase Realtime on workspace_tasks, activity_events, and workspace_projects
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.workspace_tasks;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.activity_events;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.workspace_projects;
    exception when duplicate_object then null;
    end;
  end if;
end $$;

-- ============================================================================
-- FILE: supabase\migrations\0015_workspace_board_enhancements.sql
-- ============================================================================

-- HackPrep Project Workspace Board Enhancements
-- Adds updated_by tracking for Realtime conflict toasts, blocked_reason check, editor role helper, and Realtime for subtasks/comments.

alter table if exists public.workspace_tasks
  add column if not exists updated_by text null references public.user_profiles (user_id) on delete set null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'workspace_tasks_blocked_reason_chk'
  ) then
    alter table public.workspace_tasks
      add constraint workspace_tasks_blocked_reason_chk
      check (not is_blocked or char_length(trim(coalesce(blocked_reason, ''))) > 0);
  end if;
end $$;

create index if not exists workspace_tasks_project_status_pos_idx
  on public.workspace_tasks (project_id, status, position);

-- Viewer-aware editor helper (owner and non-viewer Team Hub members can edit)
create or replace function public.is_project_editor(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_projects wp
    where wp.id = p_project_id
      and (
        wp.owner_id = (select auth.uid()::text)
        or (
          wp.team_id is not null
          and (
            exists (
              select 1 from public.teams t
              where t.id = wp.team_id and t.owner_id = (select auth.uid()::text)
            )
            or exists (
              select 1 from public.team_members tm
              where tm.team_id = wp.team_id
                and tm.user_id = (select auth.uid()::text)
                and lower(coalesce(tm.role, 'member')) <> 'viewer'
            )
          )
        )
      )
  );
$$;

-- Tighten write policies on workspace_tasks, task_subtasks, task_comments to exclude viewer-role accounts
drop policy if exists "Project members manage workspace_tasks" on public.workspace_tasks;
drop policy if exists "Project members read workspace_tasks" on public.workspace_tasks;
create policy "Project members read workspace_tasks"
  on public.workspace_tasks for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors write workspace_tasks" on public.workspace_tasks;
create policy "Project editors write workspace_tasks"
  on public.workspace_tasks for insert to authenticated
  with check (public.is_project_editor(project_id));
drop policy if exists "Project editors update workspace_tasks" on public.workspace_tasks;
create policy "Project editors update workspace_tasks"
  on public.workspace_tasks for update to authenticated
  using (public.is_project_editor(project_id))
  with check (public.is_project_editor(project_id));
drop policy if exists "Project editors delete workspace_tasks" on public.workspace_tasks;
create policy "Project editors delete workspace_tasks"
  on public.workspace_tasks for delete to authenticated
  using (public.is_project_editor(project_id));

drop policy if exists "Project members manage task_subtasks" on public.task_subtasks;
drop policy if exists "Project members read task_subtasks" on public.task_subtasks;
create policy "Project members read task_subtasks"
  on public.task_subtasks for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors write task_subtasks" on public.task_subtasks;
create policy "Project editors write task_subtasks"
  on public.task_subtasks for all to authenticated
  using (public.is_project_editor(project_id))
  with check (public.is_project_editor(project_id));

drop policy if exists "Project members manage task_comments" on public.task_comments;
drop policy if exists "Project members read task_comments" on public.task_comments;
create policy "Project members read task_comments"
  on public.task_comments for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors write task_comments" on public.task_comments;
create policy "Project editors write task_comments"
  on public.task_comments for all to authenticated
  using (public.is_project_editor(project_id))
  with check (public.is_project_editor(project_id));

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.task_subtasks;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.task_comments;
    exception when duplicate_object then null;
    end;
  end if;
end $$;

-- ============================================================================
-- FILE: supabase\migrations\0016_workspace_overview_aggregates.sql
-- ============================================================================

-- HackPrep Project Workspace Overview Aggregates & Member Availability
-- Safe & idempotent: builds on 0014 and 0015 without altering existing working structures.

-- 1. Per-project Member Availability (for Team capacity until deadline)
create table if not exists public.workspace_member_availability (
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  user_id text not null default auth.uid()::text references public.user_profiles (user_id) on delete cascade,
  hours_available numeric not null check (hours_available >= 0 and hours_available <= 500),
  updated_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create index if not exists workspace_member_availability_project_idx
  on public.workspace_member_availability (project_id);

alter table public.workspace_member_availability enable row level security;

drop policy if exists "Project members read availability" on public.workspace_member_availability;
create policy "Project members read availability"
  on public.workspace_member_availability for select to authenticated
  using (public.is_project_member(project_id));

drop policy if exists "Project members upsert own availability" on public.workspace_member_availability;
create policy "Project members upsert own availability"
  on public.workspace_member_availability for insert to authenticated
  with check (public.is_project_member(project_id) and user_id = (select auth.uid()::text));

drop policy if exists "Project members update own availability" on public.workspace_member_availability;
create policy "Project members update own availability"
  on public.workspace_member_availability for update to authenticated
  using (public.is_project_member(project_id) and user_id = (select auth.uid()::text))
  with check (public.is_project_member(project_id) and user_id = (select auth.uid()::text));

-- 2. Single-call Overview Aggregate RPC (returns real SQL-computed stats)
create or replace function public.get_workspace_overview_summary(p_project_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid text := (select auth.uid()::text);
  v_tasks jsonb;
  v_capacity jsonb;
  v_submission jsonb;
  v_next_milestone jsonb;
begin
  if v_uid is not null and not public.is_project_member(p_project_id) then
    raise exception 'Not authorized for this project.';
  end if;

  select jsonb_build_object(
    'total', count(*),
    'done', count(*) filter (where status = 'done'),
    'inProgress', count(*) filter (where status = 'in_progress' and not is_blocked),
    'blocked', count(*) filter (where is_blocked and status <> 'done'),
    'todo', count(*) filter (where status = 'todo' and not is_blocked),
    'openEstimateHours', coalesce(sum(estimate_hours) filter (where status <> 'done' and estimate_hours is not null), 0),
    'missingEstimateCount', count(*) filter (where status <> 'done' and estimate_hours is null),
    'overdueCount', count(*) filter (where status <> 'done' and due_date is not null and due_date < current_date),
    'unassignedCount', count(*) filter (where status <> 'done' and assignee_id is null)
  )
  into v_tasks
  from public.workspace_tasks
  where project_id = p_project_id;

  select jsonb_build_object(
    'enteredCount', count(*),
    'totalHours', coalesce(sum(hours_available), 0)
  )
  into v_capacity
  from public.workspace_member_availability
  where project_id = p_project_id;

  select jsonb_build_object(
    'total', count(*),
    'ready', count(*) filter (where status = 'ready'),
    'requiredTotal', count(*) filter (where required),
    'requiredReady', count(*) filter (where required and status = 'ready')
  )
  into v_submission
  from public.submission_items
  where project_id = p_project_id;

  select jsonb_build_object(
    'id', m.id,
    'title', m.title,
    'dueDate', m.due_date,
    'phase', m.phase,
    'taskCount', (
      select count(*) from public.workspace_tasks wt
      where wt.project_id = p_project_id
        and (m.phase is null or wt.phase = m.phase)
    )
  )
  into v_next_milestone
  from public.workspace_milestones m
  where m.project_id = p_project_id and not m.is_completed
  order by m.due_date asc nulls last, m.sort asc
  limit 1;

  return jsonb_build_object(
    'tasks', coalesce(v_tasks, '{}'::jsonb),
    'capacity', coalesce(v_capacity, '{}'::jsonb),
    'submission', coalesce(v_submission, '{}'::jsonb),
    'nextMilestone', v_next_milestone
  );
end;
$$;

-- 3. Enable Realtime on workspace_member_availability
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.workspace_member_availability;
    exception when duplicate_object then null;
    end;
  end if;
end $$;

-- ============================================================================
-- FILE: supabase\migrations\0017_workspace_docs_realtime.sql
-- ============================================================================

-- HackPrep Project Workspace Docs Enhancements & Realtime
-- Adds linked_task_ids on documents, viewer read-only RLS enforcement, and Realtime for documents/document_versions.

alter table if exists public.documents
  add column if not exists linked_task_ids uuid[] not null default '{}';

drop policy if exists "Project members manage documents" on public.documents;
drop policy if exists "Project members read documents" on public.documents;
create policy "Project members read documents"
  on public.documents for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors write documents" on public.documents;
create policy "Project editors write documents"
  on public.documents for all to authenticated
  using (public.is_project_editor(project_id))
  with check (public.is_project_editor(project_id));

drop policy if exists "Project members manage document_versions" on public.document_versions;
drop policy if exists "Project members read document_versions" on public.document_versions;
create policy "Project members read document_versions"
  on public.document_versions for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors write document_versions" on public.document_versions;
create policy "Project editors write document_versions"
  on public.document_versions for all to authenticated
  using (public.is_project_editor(project_id))
  with check (public.is_project_editor(project_id));

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.documents;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.document_versions;
    exception when duplicate_object then null;
    end;
  end if;
end $$;

-- ============================================================================
-- FILE: supabase\migrations\0018_workspace_activity_enhancements.sql
-- ============================================================================

-- HackPrep Project Workspace Activity & Check-ins Enhancements
-- Adds daily check-in uniqueness + editing window fields, per-project member focus, tightened check-in RLS, and Realtime for checkins.

alter table if exists public.workspace_member_availability
  alter column hours_available set default 0;

alter table if exists public.workspace_member_availability
  add column if not exists project_focus text not null default '';

alter table if exists public.checkins
  add column if not exists checkin_date date,
  add column if not exists updated_at timestamptz not null default now();

update public.checkins
set checkin_date = (created_at at time zone 'UTC')::date
where checkin_date is null;

alter table if exists public.checkins
  alter column checkin_date set default current_date,
  alter column checkin_date set not null;

-- Keep only the newest row per (project_id, user_id, checkin_date) before creating unique index
delete from public.checkins a
using public.checkins b
where a.project_id = b.project_id
  and a.user_id = b.user_id
  and a.checkin_date = b.checkin_date
  and (a.created_at < b.created_at or (a.created_at = b.created_at and a.id < b.id));

create unique index if not exists checkins_project_user_date_uidx
  on public.checkins (project_id, user_id, checkin_date);

drop policy if exists "Project members manage checkins" on public.checkins;
drop policy if exists "Project members read checkins" on public.checkins;
create policy "Project members read checkins"
  on public.checkins for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors insert own checkins" on public.checkins;
create policy "Project editors insert own checkins"
  on public.checkins for insert to authenticated
  with check (public.is_project_editor(project_id) and user_id = (select auth.uid()::text));
drop policy if exists "Project editors update own checkins" on public.checkins;
create policy "Project editors update own checkins"
  on public.checkins for update to authenticated
  using (public.is_project_editor(project_id) and user_id = (select auth.uid()::text))
  with check (public.is_project_editor(project_id) and user_id = (select auth.uid()::text));

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.checkins;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.activity_events;
    exception when duplicate_object then null;
    end;
  end if;
end $$;

-- ============================================================================
-- FILE: supabase\migrations\0019_workspace_submission_enhancements.sql
-- ============================================================================

-- HackPrep Project Workspace Submission Enhancements & Realtime
-- Adds submitted_at, item notes/links/doc references, criterion doc mapping, strict RLS, and Realtime publication.

alter table if exists public.workspace_projects
  add column if not exists submitted_at timestamptz null;

alter table if exists public.submission_items
  add column if not exists note text not null default '',
  add column if not exists linked_doc_id uuid null references public.documents (id) on delete set null,
  add column if not exists requires_link boolean not null default false;

update public.submission_items
set requires_link = true
where requires_link = false
  and (
    lower(title) like '%repository%'
    or lower(title) like '%demo link%'
    or lower(title) like '%video%'
  );

alter table if exists public.judging_criteria
  add column if not exists linked_doc_id uuid null references public.documents (id) on delete set null;

drop policy if exists "Project members manage submission_items" on public.submission_items;
drop policy if exists "Project members read submission_items" on public.submission_items;
create policy "Project members read submission_items"
  on public.submission_items for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors write submission_items" on public.submission_items;
create policy "Project editors write submission_items"
  on public.submission_items for all to authenticated
  using (public.is_project_editor(project_id))
  with check (public.is_project_editor(project_id));

drop policy if exists "Project members manage judging_criteria" on public.judging_criteria;
drop policy if exists "Project members read judging_criteria" on public.judging_criteria;
create policy "Project members read judging_criteria"
  on public.judging_criteria for select to authenticated
  using (public.is_project_member(project_id));
drop policy if exists "Project editors write judging_criteria" on public.judging_criteria;
create policy "Project editors write judging_criteria"
  on public.judging_criteria for all to authenticated
  using (public.is_project_editor(project_id))
  with check (public.is_project_editor(project_id));

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.submission_items;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.judging_criteria;
    exception when duplicate_object then null;
    end;
  end if;
end $$;

-- ============================================================================
-- FILE: supabase\migrations\0020_workspace_setup_status_and_reload.sql
-- ============================================================================

-- HackPrep Project Workspace Setup Health Check & PostgREST Schema Reload
-- Safe & idempotent: can be run repeatedly without altering data.

create or replace function public.get_workspace_setup_status()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with expected_tables(name) as (
    values
      ('workspace_projects'),
      ('workspace_tasks'),
      ('task_subtasks'),
      ('task_comments'),
      ('workspace_milestones'),
      ('documents'),
      ('document_versions'),
      ('checkins'),
      ('activity_events'),
      ('submission_items'),
      ('judging_criteria'),
      ('workspace_member_availability')
  ),
  expected_functions(name) as (
    values
      ('is_project_member'),
      ('is_project_editor'),
      ('is_project_owner'),
      ('create_workspace_project_from_blueprint'),
      ('create_manual_workspace_project'),
      ('get_workspace_overview_summary')
  ),
  table_status as (
    select
      et.name,
      exists (
        select 1 from pg_tables pt
        where pt.schemaname = 'public' and pt.tablename = et.name
      ) as exists,
      coalesce((
        select pt.rowsecurity from pg_tables pt
        where pt.schemaname = 'public' and pt.tablename = et.name
      ), false) as "rlsEnabled"
    from expected_tables et
  ),
  fn_status as (
    select
      ef.name,
      exists (
        select 1 from pg_proc p
        join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.proname = ef.name
      ) as exists
    from expected_functions ef
  )
  select jsonb_build_object(
    'tables', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'exists', exists, 'rlsEnabled', "rlsEnabled") order by name), '[]'::jsonb) from table_status),
    'functions', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'exists', exists) order by name), '[]'::jsonb) from fn_status)
  );
$$;

grant execute on function public.get_workspace_setup_status() to authenticated;

notify pgrst, 'reload schema';

