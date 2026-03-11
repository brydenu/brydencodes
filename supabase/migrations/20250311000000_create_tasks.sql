-- Tasks table for the tasks app. Scoped by user_id; RLS enforces auth.
-- Run: Supabase Dashboard → SQL Editor → paste and run this file, or `supabase db push` from project root.

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  notes text,
  is_urgent boolean not null default false,
  is_important boolean not null default false,
  status text not null check (status in ('backlog', 'doing', 'done')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  due_date timestamptz,
  promote_to_urgent_when text check (promote_to_urgent_when in ('2_days_before_due', 'after_days_in_later')),
  promote_after_days_in_later smallint,
  backlog_later_since timestamptz,
  completed_at timestamptz,
  subtasks jsonb,
  recurring jsonb,
  archived_at timestamptz,
  sort_order integer not null default 0,
  tags text[] not null default '{}',
  time_estimate_minutes integer
);

create index if not exists tasks_user_id_idx on public.tasks(user_id);
create index if not exists tasks_user_id_status_idx on public.tasks(user_id, status);

-- Reuse set_updated_at from blog migration (idempotent)
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists tasks_updated_at on public.tasks;
create trigger tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

alter table public.tasks enable row level security;

create policy "User can select own tasks"
  on public.tasks for select
  using (auth.uid() = user_id);

create policy "User can insert own tasks"
  on public.tasks for insert
  with check (auth.uid() = user_id);

create policy "User can update own tasks"
  on public.tasks for update
  using (auth.uid() = user_id);

create policy "User can delete own tasks"
  on public.tasks for delete
  using (auth.uid() = user_id);
