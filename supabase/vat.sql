-- FSCF Ireland Ltd app: VAT returns section for the owner only (23 Dec 2026).
-- Run once in Supabase › SQL Editor, AFTER prices.sql. Safe to run again.
-- Adds the VAT section's bank lines and receipts (settings rows kind 'vatLine' and 'vatRcpt') to the owner-only rows.
-- Receipt photos are files in My files (project_id 'library'), already owner only (operatives.sql).
drop policy if exists staff_settings on public.settings;
create policy staff_settings on public.settings for all to authenticated
  using (public.is_owner() or (public.is_staff()
    and id not in ('quoteBook', 'bizMarks', 'bizNames', 'calSync', 'costing')
    and id not like '$m:%'
    and coalesce(data->>'kind', '') not in ('bookArchive', 'ownerMoney', 'po', 'payee', 'spendRow', 'costing', 'vatLine', 'vatRcpt')))
  with check (public.is_owner() or (public.is_staff()
    and id not in ('quoteBook', 'bizMarks', 'bizNames', 'calSync', 'costing')
    and id not like '$m:%'
    and coalesce(data->>'kind', '') not in ('bookArchive', 'ownerMoney', 'po', 'payee', 'spendRow', 'costing', 'vatLine', 'vatRcpt')));

select 'VAT records are now owner only' as result;
