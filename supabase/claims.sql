-- FSCF Ireland Ltd app: team receipts (24 Dec 2026).
-- Run once in Supabase › SQL Editor. Safe to run again.
-- Operatives send receipts they paid for (settings rows kind 'expense', photos = files with project_id 'expenses').
-- These two extra rules make sure each operative can only read and change their OWN receipts; the owner sees them all.
-- They are added on top of the existing rules (restrictive), so nothing else changes.
drop policy if exists claims_own on public.settings;
create policy claims_own on public.settings as restrictive for all to authenticated
  using (public.is_owner() or coalesce(data->>'kind', '') <> 'expense' or data->>'byUid' = auth.uid()::text)
  with check (public.is_owner() or coalesce(data->>'kind', '') <> 'expense' or data->>'byUid' = auth.uid()::text);

drop policy if exists claims_own_files on public.files;
create policy claims_own_files on public.files as restrictive for all to authenticated
  using (public.is_owner() or coalesce(project_id, '') <> 'expenses' or data->>'byUid' = auth.uid()::text)
  with check (public.is_owner() or coalesce(project_id, '') <> 'expenses' or data->>'byUid' = auth.uid()::text);

select 'Team receipts: each operative sees only their own' as result;
