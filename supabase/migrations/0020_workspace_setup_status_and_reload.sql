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
