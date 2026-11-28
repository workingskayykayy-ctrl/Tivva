-- Publish only approved trend metadata to signed-in and public visitors.
-- This does not expose pending/rejected submissions or grant media rights.
drop policy if exists "Anyone can view approved trend links" on public.trend_submissions;
create policy "Anyone can view approved trend links"
on public.trend_submissions
for select
to anon, authenticated
using (status = 'approved');

grant select on table public.trend_submissions to anon, authenticated;
