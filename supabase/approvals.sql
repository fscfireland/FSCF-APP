-- FSCF Ireland Ltd app: weekly timesheet approval (owner, 01/01/2027).
-- Run once in Supabase › SQL Editor. Safe to run again. Nothing changes for the owner.
-- Approvals are settings rows kind 'tsApproval' ("who" = the person's sign-in email). An operative can only READ their own;
-- only the owner can approve, query or reopen a week. Added on top of the existing rules (restrictive).
drop policy if exists appr_read on public.settings;
create policy appr_read on public.settings as restrictive for select to authenticated
  using (public.is_owner() or coalesce(data->>'kind', '') <> 'tsApproval' or lower(coalesce(data->>'who', '')) = lower(coalesce(auth.jwt()->>'email', '')));
drop policy if exists appr_add on public.settings;
create policy appr_add on public.settings as restrictive for insert to authenticated
  with check (public.is_owner() or coalesce(data->>'kind', '') <> 'tsApproval');
drop policy if exists appr_change on public.settings;
create policy appr_change on public.settings as restrictive for update to authenticated
  using (public.is_owner() or coalesce(data->>'kind', '') <> 'tsApproval')
  with check (public.is_owner() or coalesce(data->>'kind', '') <> 'tsApproval');
drop policy if exists appr_delete on public.settings;
create policy appr_delete on public.settings as restrictive for delete to authenticated
  using (public.is_owner() or coalesce(data->>'kind', '') <> 'tsApproval');

select 'Timesheet approvals: only the owner approves' as result;
