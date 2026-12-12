-- 8. Timesheets (12 Dec 2026): operatives may change their OWN timesheet times in the app; only the owner can see or
-- change anyone else's. Run once in Supabase › SQL Editor, after operatives.sql and portal.sql.
-- Time rows are settings rows with data.kind = 'time' and data.who = the person's sign-in email.
drop policy if exists time_own on public.settings;
create policy time_own on public.settings as restrictive for all to authenticated
  using (public.is_owner() or coalesce(data->>'kind', '') <> 'time' or lower(coalesce(data->>'who', '')) = lower(coalesce(auth.jwt()->>'email', '')))
  with check (public.is_owner() or coalesce(data->>'kind', '') <> 'time' or lower(coalesce(data->>'who', '')) = lower(coalesce(auth.jwt()->>'email', '')));

select 'Timesheet rule ready' as result;
