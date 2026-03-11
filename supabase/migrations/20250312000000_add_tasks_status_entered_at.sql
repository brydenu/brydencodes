-- When a task's status changes, we record when it entered the current section.
-- Backfill: use created_at so existing rows have a value.

alter table public.tasks
  add column if not exists status_entered_at timestamptz default now();

update public.tasks
set status_entered_at = created_at
where status_entered_at is null;
