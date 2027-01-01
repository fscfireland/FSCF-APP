-- FSCF Ireland Ltd app: timesheets private to each operative (owner, 01/01/2027).
-- Run once in Supabase › SQL Editor, after operatives2.sql. Safe to run again.
-- Sign-ins, time and leave (settings rows kind 'time', "who" = the person's sign-in email): an operative reads and changes only
-- their own; the owner sees everyone's. Added on top of the existing rules (restrictive), so nothing else changes.
drop policy if exists time_private on public.settings;
create policy time_private on public.settings as restrictive for all to authenticated
  using (public.is_owner() or coalesce(data->>'kind', '') <> 'time' or lower(coalesce(data->>'who', '')) = lower(coalesce(auth.jwt()->>'email', '')))
  with check (public.is_owner() or coalesce(data->>'kind', '') <> 'time' or lower(coalesce(data->>'who', '')) = lower(coalesce(auth.jwt()->>'email', '')));

select 'Timesheets: each operative sees only their own' as result;
