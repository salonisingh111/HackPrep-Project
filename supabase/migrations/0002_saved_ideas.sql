-- HackPrep AI Idea Generator: Saved Ideas Table & Auth Profile Trigger
-- Enforces strict per-user Row Level Security so users only access their own saved ideas.

-- Automatically create a profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Saved generated ideas table
create table if not exists public.saved_ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  tagline text not null,
  problem_statement text not null,
  proposed_solution text not null,
  description text not null,
  target_users text not null,
  why_useful text not null default '',
  features text[] not null default '{}',
  tech_stack text[] not null default '{}',
  required_skills text[] not null default '{}',
  difficulty text not null,
  estimated_scope text not null default '',
  mvp text not null,
  technical_challenges text[] not null default '{}',
  future_improvements text[] not null default '{}',
  requirements jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists saved_ideas_user_id_created_idx
  on public.saved_ideas (user_id, created_at desc);

alter table public.saved_ideas enable row level security;

create policy "Users select only their own saved ideas"
  on public.saved_ideas for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users insert only their own saved ideas"
  on public.saved_ideas for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users update only their own saved ideas"
  on public.saved_ideas for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users delete only their own saved ideas"
  on public.saved_ideas for delete
  to authenticated
  using (auth.uid() = user_id);
