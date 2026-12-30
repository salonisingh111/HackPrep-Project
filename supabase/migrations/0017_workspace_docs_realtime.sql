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
