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
