-- FSCF Ireland Ltd app: prices for the owner only (22 Dec 2026).
-- Run once in Supabase › SQL Editor, AFTER operatives.sql and portal.sql. Safe to run again.
-- The app now sends cost prices, labour and values in separate settings rows (kind 'ownerMoney'); this makes those rows,
-- purchase orders, payees, bank spend rows and the costing record owner only, on top of the owner-only rows operatives.sql set.
drop policy if exists staff_settings on public.settings;
create policy staff_settings on public.settings for all to authenticated
  using (public.is_owner() or (public.is_staff()
    and id not in ('quoteBook', 'bizMarks', 'bizNames', 'calSync', 'costing')
    and id not like '$m:%'
    and coalesce(data->>'kind', '') not in ('bookArchive', 'ownerMoney', 'po', 'payee', 'spendRow', 'costing')))
  with check (public.is_owner() or (public.is_staff()
    and id not in ('quoteBook', 'bizMarks', 'bizNames', 'calSync', 'costing')
    and id not like '$m:%'
    and coalesce(data->>'kind', '') not in ('bookArchive', 'ownerMoney', 'po', 'payee', 'spendRow', 'costing')));

select 'Prices are now owner only' as result;
