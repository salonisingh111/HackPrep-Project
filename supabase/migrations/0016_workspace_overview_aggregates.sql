-- HackPrep Project Workspace Overview Aggregates & Member Availability
-- Safe & idempotent: builds on 0014 and 0015 without altering existing working structures.

-- 1. Per-project Member Availability (for Team capacity until deadline)
create table if not exists public.workspace_member_availability (
  project_id uuid not null references public.workspace_projects (id) on delete cascade,
  user_id text not null default (select auth.uid()::text) references public.user_profiles (user_id) on delete cascade,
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
