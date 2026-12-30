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
