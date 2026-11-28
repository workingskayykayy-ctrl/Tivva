-- Tivva's owned/cleared starter entertainment library.
-- Run this in Supabase SQL Editor. Add only video files Tivva owns or has permission to redistribute.
create table if not exists public.tivva_library_videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  creator_name text not null,
  creator_url text,
  video_url text not null,
  poster_url text,
  category text not null default 'Entertainment',
  caption text not null default '',
  license_name text not null,
  license_url text,
  source_url text,
  is_approved boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.tivva_library_videos enable row level security;

drop policy if exists "Anyone can view approved Tivva library videos" on public.tivva_library_videos;
create policy "Anyone can view approved Tivva library videos"
on public.tivva_library_videos
for select
to anon, authenticated
using (is_approved = true and is_active = true);

grant select on public.tivva_library_videos to anon, authenticated;

create index if not exists tivva_library_videos_active_category_idx
on public.tivva_library_videos (is_active, category, created_at desc);
