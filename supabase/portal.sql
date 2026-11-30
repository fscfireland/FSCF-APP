-- 8. Customer portal (roadmap 5, 30 Nov 2026). Run once in Supabase › SQL Editor (after operatives.sql). Safe to run again.
-- A customer signs in and sees ONLY the sites the owner has shared with them (site details › customer + "share on the
-- customer portal"): doors, results, defects with their remedial wording, and the reports, certificates and RAMS on those
-- sites. Never prices, costs, quotes or materials. Every sign-in, site view and download is logged for the owner.

-- The owner gives access: role 'customer' plus the customer code (CHES-001 …) from the app's customer list.
drop function if exists public.set_person(text, text, text);
create or replace function public.set_person(p_email text, p_role text, p_name text default null, p_code text default null) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if not public.is_owner() then raise exception 'Only the owner can do this'; end if;
  if p_role not in ('operative', 'customer', 'none') then raise exception 'Unknown role'; end if;
  if p_role = 'customer' and coalesce(trim(p_code), '') = '' then raise exception 'Pick the customer this person belongs to'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is null then raise exception 'No account with that email yet: ask them to open the app and tap Create account first'; end if;
  if uid = auth.uid() then raise exception 'That is your own account (the owner)'; end if;
  if p_role = 'none' then delete from public.app_users where user_id = uid; return 'removed'; end if;
  insert into public.app_users (user_id, role, name, email, customer_code)
  values (uid, p_role, nullif(trim(p_name), ''), lower(trim(p_email)), case when p_role = 'customer' then upper(trim(p_code)) end)
  on conflict (user_id) do update set role = excluded.role, name = coalesce(excluded.name, public.app_users.name),
    email = excluded.email, customer_code = excluded.customer_code;
  return p_role;
end $$;
grant execute on function public.set_person(text, text, text, text) to authenticated;

create or replace function public.my_code() returns text
language sql stable security definer set search_path = public as $$
  select customer_code from public.app_users where user_id = auth.uid()
$$;

-- Everything a customer may see, as one JSON answer (no prices: materials and costs are never included).
create or replace function public.portal_data() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id, 'site', p.data->>'site', 'address', p.data->>'address', 'client', p.data->>'client', 'date', p.data->>'date',
    'doors', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', d.id, 'pinNo', d.data->'pinNo', 'ref', d.data->>'ref', 'location', d.data->>'location',
        'doorType', d.data->>'doorType', 'status', d.data->>'status', 'inspectedOn', d.data->>'inspectedOn', 'nextDue', d.data->>'nextDue',
        'defects', (select coalesce(jsonb_agg(jsonb_build_object('label', x->>'label', 'remedial', x->>'remedial', 'art', x->>'art')), '[]'::jsonb)
                    from jsonb_array_elements(case when jsonb_typeof(d.data->'defects') = 'array' then d.data->'defects' else '[]'::jsonb end) x)
      ) order by d.data->>'ref'), '[]'::jsonb)
      from public.doors d where d.project_id = p.id and not d.deleted),
    'files', (select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'name', f.data->>'name', 'folder', f.data->>'folder',
        'path', f.data->'blob'->>'__blob', 'type', f.data->'blob'->>'type', 'date', f.updated_at) order by f.updated_at desc), '[]'::jsonb)
      from public.files f where f.project_id = p.id and not f.deleted and f.data->>'folder' in ('Reports', 'Certificates', 'RAMS'))
  ) order by p.data->>'site'), '[]'::jsonb)
  from public.projects p
  where not p.deleted and public.my_role() = 'customer' and coalesce(p.data->>'customerCode', '') <> ''
    and upper(p.data->>'customerCode') = upper(public.my_code())
    and coalesce((p.data->>'portalShare')::boolean, false)
$$;
grant execute on function public.portal_data() to authenticated;

-- Customers may open the report / certificate / RAMS files of their shared sites, nothing else in storage.
drop policy if exists "customers read shared files" on storage.objects;
create policy "customers read shared files" on storage.objects for select to authenticated using (
  bucket_id = 'media' and public.my_role() = 'customer' and exists (
    select 1 from public.files f join public.projects p on p.id = f.project_id
    where f.data->'blob'->>'__blob' = name and not f.deleted and not p.deleted
      and f.data->>'folder' in ('Reports', 'Certificates', 'RAMS')
      and upper(coalesce(p.data->>'customerCode', '')) = upper(public.my_code())
      and coalesce((p.data->>'portalShare')::boolean, false)));

select 'Customer portal ready' as result;
