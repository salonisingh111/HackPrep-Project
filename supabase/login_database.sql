-- Run this in your Supabase SQL Editor for table `public.login_database`
alter table public.login_database
  add column if not exists full_name text not null default '',
  add column if not exists email text,
  add column if not exists password_hash text;

create unique index if not exists login_database_email_unique
  on public.login_database (lower(email));
