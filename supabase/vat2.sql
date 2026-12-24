-- FSCF Ireland Ltd app: VAT returns section for the owner only (24 Dec 2026, adds the Drive folder lists).
-- Run once in Supabase › SQL Editor, AFTER prices.sql. Safe to run again.
-- Adds the VAT section's bank lines, receipts and Drive folder lists (settings rows kind 'vatLine', 'vatRcpt', 'vatDrive') to the owner-only rows.
-- Receipt photos are files in My files (project_id 'library'), already owner only (operatives.sql).
drop policy if exists staff_settings on public.settings;
create policy staff_settings on public.settings for all to authenticated
  using (public.is_owner() or (public.is_staff()
    and id not in ('quoteBook', 'bizMarks', 'bizNames', 'calSync', 'costing')
    and id not like '$m:%'
    and coalesce(data->>'kind', '') not in ('bookArchive', 'ownerMoney', 'po', 'payee', 'spendRow', 'costing', 'vatLine', 'vatRcpt', 'vatDrive')))
  with check (public.is_owner() or (public.is_staff()
    and id not in ('quoteBook', 'bizMarks', 'bizNames', 'calSync', 'costing')
    and id not like '$m:%'
    and coalesce(data->>'kind', '') not in ('bookArchive', 'ownerMoney', 'po', 'payee', 'spendRow', 'costing', 'vatLine', 'vatRcpt', 'vatDrive')));

select 'VAT records and Drive lists are now owner only' as result;
