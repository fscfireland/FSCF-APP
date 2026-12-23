-- FSCF Ireland Ltd customer portal, part 3 (23 Dec 2026). Run once in Supabase › SQL Editor, after portal2.sql.
-- Adds each door's numbered QR label (tagNo) to the portal data, so a customer who scans a numbered label
-- (<web address>#tag=000123) is taken to that door on their portal. Nothing else changes; prices are never included.
create or replace function public.portal_data() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id, 'site', p.data->>'site', 'address', p.data->>'address', 'client', p.data->>'client', 'date', p.data->>'date',
    'doors', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', d.id, 'pinNo', d.data->'pinNo', 'ref', d.data->>'ref', 'location', d.data->>'location',
        'doorType', d.data->>'doorType', 'status', d.data->>'status', 'inspectedOn', d.data->>'inspectedOn', 'nextDue', d.data->>'nextDue',
        'tagNo', d.data->>'tagNo', 'sourceDoorId', d.data->>'sourceDoorId', 'createdAt', d.data->>'createdAt', 'planId', d.data->>'planId',
        'plan', (select pl.data->>'name' from public.plans pl where pl.id = d.data->>'planId'),
        'collection', (select pl.data->>'collection' from public.plans pl where pl.id = d.data->>'planId'),
        'defects', (select coalesce(jsonb_agg(jsonb_build_object('label', x->>'label', 'remedial', x->>'remedial', 'art', x->>'art')), '[]'::jsonb)
                    from jsonb_array_elements(case when jsonb_typeof(d.data->'defects') = 'array' then d.data->'defects' else '[]'::jsonb end) x)
      ) order by d.data->>'ref'), '[]'::jsonb)
      from public.doors d where d.project_id = p.id and not d.deleted),
    'files', (select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'name', f.data->>'name', 'folder', f.data->>'folder',
        'path', f.data->'blob'->>'__blob', 'type', f.data->'blob'->>'type', 'date', f.updated_at,
        'quoteId', f.data->>'quoteId', 'quoteRef', f.data->>'quoteRef', 'quoteTotal', f.data->'quoteTotal', 'doorId', f.data->>'logbookDoor') order by f.updated_at desc), '[]'::jsonb)
      from public.files f where f.project_id = p.id and not f.deleted and f.data->>'folder' in ('Reports', 'Certificates', 'RAMS', 'Logbooks', 'Quotes'))
  ) order by p.data->>'site'), '[]'::jsonb)
  from public.projects p
  where not p.deleted and public.my_role() = 'customer' and coalesce(p.data->>'customerCode', '') <> ''
    and upper(p.data->>'customerCode') = upper(public.my_code())
    and coalesce((p.data->>'portalShare')::boolean, false)
$$;
grant execute on function public.portal_data() to authenticated;
