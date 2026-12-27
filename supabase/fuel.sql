-- FSCF Ireland Ltd app: fuel log for the owner only (27 Dec 2026).
-- Run once in Supabase › SQL Editor, AFTER vat2.sql. Safe to run again.
-- Adds the fuel fills, odometer readings and the list of fuel invoices already read
-- (settings rows kind 'fuel', 'odo', 'fuelDocs') to the owner-only rows.
drop policy if exists staff_settings on public.settings;
create policy staff_settings on public.settings for all to authenticated
  using (public.is_owner() or (public.is_staff()
    and id not in ('quoteBook', 'bizMarks', 'bizNames', 'calSync', 'costing', 'fueldocs')
    and id not like '$m:%'
    and coalesce(data->>'kind', '') not in ('bookArchive', 'ownerMoney', 'po', 'payee', 'spendRow', 'costing', 'vatLine', 'vatRcpt', 'vatDrive', 'fuel', 'odo', 'fuelDocs')))
  with check (public.is_owner() or (public.is_staff()
    and id not in ('quoteBook', 'bizMarks', 'bizNames', 'calSync', 'costing', 'fueldocs')
    and id not like '$m:%'
    and coalesce(data->>'kind', '') not in ('bookArchive', 'ownerMoney', 'po', 'payee', 'spendRow', 'costing', 'vatLine', 'vatRcpt', 'vatDrive', 'fuel', 'odo', 'fuelDocs')));

select 'Fuel log is now owner only' as result;
