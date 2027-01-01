-- FSCF Ireland Ltd app: what each operative can see (owner, 01/01/2027).
-- Run once in Supabase › SQL Editor. Safe to run again. Nothing changes for the owner.
--
-- 1. Sites: an operative sees only the sites the owner ticks them on (site details › Operatives on this site,
--    stored as the site's "crew" list of emails), never a hidden site, and only those sites' drawings, doors, photos and files.
-- 2. Their own records: tools, stock, stock used, deliveries, ladders, ladder checks, vans, van checks, tasks,
--    booked visits and the km log. An operative sees and changes only the ones they made (byUid);
--    the owner sees everyone's. The owner's stock can be READ by operatives (view only), never changed.
-- These rules are added on top of the existing ones (restrictive), so everything else stays as it is.

create or replace function public.my_sites() returns setof text
language sql stable security definer set search_path = public as $$
  select id from public.projects
  where deleted = false
    and coalesce(data->>'archived', 'false') <> 'true'
    and coalesce(data->'crew', '[]'::jsonb) ? lower(coalesce(auth.jwt()->>'email', ''))
$$;
revoke all on function public.my_sites() from public;
grant execute on function public.my_sites() to authenticated;

-- sites
drop policy if exists ops_sites on public.projects;
create policy ops_sites on public.projects as restrictive for all to authenticated
  using (public.is_owner() or (coalesce(data->>'archived', 'false') <> 'true'
    and coalesce(data->'crew', '[]'::jsonb) ? lower(coalesce(auth.jwt()->>'email', ''))))
  with check (public.is_owner() or coalesce(data->'crew', '[]'::jsonb) ? lower(coalesce(auth.jwt()->>'email', '')));

-- drawings, doors, photos: only on their sites
do $$
declare t text;
begin
  foreach t in array array['plans', 'doors', 'photos'] loop
    execute format('drop policy if exists ops_sites on public.%I', t);
    execute format($f$create policy ops_sites on public.%I as restrictive for all to authenticated
      using (public.is_owner() or project_id is null or project_id in (select public.my_sites()))
      with check (public.is_owner() or project_id is null or project_id in (select public.my_sites()))$f$, t);
  end loop;
end $$;

-- files: their sites, their own receipts folder (claims.sql still checks those are their own), nothing else
drop policy if exists ops_sites on public.files;
create policy ops_sites on public.files as restrictive for all to authenticated
  using (public.is_owner() or project_id is null or project_id = 'expenses' or project_id in (select public.my_sites()))
  with check (public.is_owner() or project_id is null or project_id = 'expenses' or project_id in (select public.my_sites()));

-- their own records (settings rows of these kinds)
drop policy if exists ops_own_read on public.settings;
create policy ops_own_read on public.settings as restrictive for select to authenticated
  using (public.is_owner()
    or coalesce(data->>'kind', '') not in ('tool', 'stock', 'stockUse', 'stockDel', 'ladder', 'ladderCheck', 'vehicle', 'vehicleCheck', 'task', 'booking', 'kmLog')
    or data->>'byUid' = auth.uid()::text
    or (data->>'kind' = 'stock' and coalesce(data->>'byUid', '') = ''));

drop policy if exists ops_own_add on public.settings;
create policy ops_own_add on public.settings as restrictive for insert to authenticated
  with check (public.is_owner()
    or coalesce(data->>'kind', '') not in ('tool', 'stock', 'stockUse', 'stockDel', 'ladder', 'ladderCheck', 'vehicle', 'vehicleCheck', 'task', 'booking', 'kmLog')
    or data->>'byUid' = auth.uid()::text);

drop policy if exists ops_own_change on public.settings;
create policy ops_own_change on public.settings as restrictive for update to authenticated
  using (public.is_owner()
    or coalesce(data->>'kind', '') not in ('tool', 'stock', 'stockUse', 'stockDel', 'ladder', 'ladderCheck', 'vehicle', 'vehicleCheck', 'task', 'booking', 'kmLog')
    or data->>'byUid' = auth.uid()::text)
  with check (public.is_owner()
    or coalesce(data->>'kind', '') not in ('tool', 'stock', 'stockUse', 'stockDel', 'ladder', 'ladderCheck', 'vehicle', 'vehicleCheck', 'task', 'booking', 'kmLog')
    or data->>'byUid' = auth.uid()::text);

drop policy if exists ops_own_delete on public.settings;
create policy ops_own_delete on public.settings as restrictive for delete to authenticated
  using (public.is_owner()
    or coalesce(data->>'kind', '') not in ('tool', 'stock', 'stockUse', 'stockDel', 'ladder', 'ladderCheck', 'vehicle', 'vehicleCheck', 'task', 'booking', 'kmLog')
    or data->>'byUid' = auth.uid()::text);

select 'Operatives now see only their own sites and records' as result;
