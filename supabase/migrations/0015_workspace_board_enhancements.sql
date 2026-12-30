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
