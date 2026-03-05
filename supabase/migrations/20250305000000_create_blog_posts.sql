-- Blog posts table for the personal blog branch.
-- Run this migration in the Supabase SQL editor or via `supabase db push`.

-- Posts table
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  body text not null default '',
  published_at timestamptz,
  scheduled_for timestamptz,
  cover_image_url text,
  tags text[] default '{}',
  author_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_slug_idx on public.posts(slug);
create index if not exists posts_published_at_idx on public.posts(published_at) where published_at is not null;
create index if not exists posts_scheduled_for_idx on public.posts(scheduled_for) where scheduled_for is not null;
create index if not exists posts_author_id_idx on public.posts(author_id);
create index if not exists posts_tags_idx on public.posts using gin(tags);

-- Updated_at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists posts_updated_at on public.posts;
create trigger posts_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

-- RLS
alter table public.posts enable row level security;

-- Public read: published posts that are either not scheduled or scheduled in the past
create policy "Public can read published posts"
  on public.posts for select
  using (
    published_at is not null
    and (scheduled_for is null or scheduled_for <= now())
  );

-- Author can read own posts (including drafts)
create policy "Author can read own posts"
  on public.posts for select
  using (auth.uid() = author_id);

-- Only authenticated user (author) can insert
create policy "Authenticated user can insert posts"
  on public.posts for insert
  with check (auth.uid() = author_id);

-- Only author can update own posts
create policy "Author can update own posts"
  on public.posts for update
  using (auth.uid() = author_id);

-- Only author can delete own posts
create policy "Author can delete own posts"
  on public.posts for delete
  using (auth.uid() = author_id);

-- Storage bucket for blog cover images (create via API or dashboard; policy below)
-- In Supabase Dashboard: Storage -> New bucket -> "blog-covers", public.
-- Or run:
insert into storage.buckets (id, name, public)
values ('blog-covers', 'blog-covers', true)
on conflict (id) do nothing;

-- Storage RLS: allow public read; allow authenticated upload/update/delete
create policy "Public can read blog covers"
  on storage.objects for select
  using (bucket_id = 'blog-covers');

create policy "Authenticated can upload blog covers"
  on storage.objects for insert
  with check (bucket_id = 'blog-covers' and auth.role() = 'authenticated');

create policy "Authenticated can update blog covers"
  on storage.objects for update
  using (bucket_id = 'blog-covers' and auth.role() = 'authenticated');

create policy "Authenticated can delete blog covers"
  on storage.objects for delete
  using (bucket_id = 'blog-covers' and auth.role() = 'authenticated');
