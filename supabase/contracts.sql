-- FSCF Ireland Ltd app: a workbook per year and the contracts list, owner only (29 Dec 2026).
-- Run once in Supabase › SQL Editor, AFTER fuel.sql. Safe to run again.
-- Adds the yearly workbooks (settings rows id 'quoteBook-<year>', kind 'yearBook'), the contracts
-- (kind 'contract') and the ID badges (kind 'badge') to the owner-only rows.
drop policy if exists staff_settings on public.settings;
create policy staff_settings on public.settings for all to authenticated
  using (public.is_owner() or (public.is_staff()
    and id not in ('quoteBook', 'bizMarks', 'bizNames', 'calSync', 'costing', 'fueldocs')
    and id not like '$m:%'
    and id not like 'quoteBook-%'
    and coalesce(data->>'kind', '') not in ('bookArchive', 'ownerMoney', 'po', 'payee', 'spendRow', 'costing', 'vatLine', 'vatRcpt', 'vatDrive', 'fuel', 'odo', 'fuelDocs', 'yearBook', 'contract', 'badge')))
  with check (public.is_owner() or (public.is_staff()
    and id not in ('quoteBook', 'bizMarks', 'bizNames', 'calSync', 'costing', 'fueldocs')
    and id not like '$m:%'
    and id not like 'quoteBook-%'
    and coalesce(data->>'kind', '') not in ('bookArchive', 'ownerMoney', 'po', 'payee', 'spendRow', 'costing', 'vatLine', 'vatRcpt', 'vatDrive', 'fuel', 'odo', 'fuelDocs', 'yearBook', 'contract', 'badge')));

select 'Yearly workbooks and contracts are now owner only' as result;
