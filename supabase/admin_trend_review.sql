-- Tivva admin-only trend moderation. Run after trend_submissions.sql.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
drop policy if exists "Admins can read their own admin membership" on public.admin_users;
create policy "Admins can read their own admin membership"
on public.admin_users for select to authenticated using (auth.uid() = user_id);
grant select on public.admin_users to authenticated;

alter table public.trend_submissions
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid references auth.users(id),
  add column if not exists review_note text not null default '';

drop policy if exists "Admins can view all trend submissions" on public.trend_submissions;
create policy "Admins can view all trend submissions"
on public.trend_submissions for select to authenticated
using (exists (select 1 from public.admin_users where admin_users.user_id = auth.uid()));

drop policy if exists "Admins can review trend submissions" on public.trend_submissions;
create policy "Admins can review trend submissions"
on public.trend_submissions for update to authenticated
using (exists (select 1 from public.admin_users where admin_users.user_id = auth.uid()))
with check (exists (select 1 from public.admin_users where admin_users.user_id = auth.uid()));

grant select, update on public.trend_submissions to authenticated;
