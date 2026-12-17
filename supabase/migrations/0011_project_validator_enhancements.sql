-- HackPrep Project Validator Enhancements: Persistent Drafts, Fix Checklist State, and Source Metadata
-- Safe & idempotent: compatible with existing 0008_project_validator.sql schema.

alter table if exists public.project_validations
  add column if not exists draft_input jsonb null,
  add column if not exists resolved_fixes text[] not null default '{}',
  add column if not exists source_idea_title text not null default '';
