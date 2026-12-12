-- 9. Customer portal extras (12 Dec 2026). Run once in Supabase › SQL Editor, AFTER operatives.sql and portal.sql.
-- Safe to run again. Adds: customers report a fault (words + photo) on a door or the site; customers accept or decline
-- a quote the owner shared on the portal (name + signature); the next inspection date and door logbooks on the portal;
-- which service / drawing each door copy belongs to. Never prices beyond the quote PDF the owner chose to share.

-- What customers send: fault reports and quote answers. The owner reads and updates them; a customer sees their own.
create table if not exists public.portal_requests (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('fault', 'quote')),
  customer_code text not null,
  project_id text not null,
  door_id text,
  file_id text,
  quote_id text,
  quote_ref text,
  text text,
  photo text,
  name text,
  decision text check (decision in ('accept', 'decline')),
  signature text,
  by_user uuid not null default auth.uid(),
  by_email text,
  status text not null default 'new' check (status in ('new', 'seen', 'done')),
  reply text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.portal_requests enable row level security;
grant select, insert, update on public.portal_requests to authenticated;
drop policy if exists "customer sees own requests" on public.portal_requests;
create policy "customer sees own requests" on public.portal_requests for select to authenticated
  using (public.is_owner() or (public.my_role() = 'customer' and upper(customer_code) = upper(public.my_code())));
drop policy if exists "owner updates requests" on public.portal_requests;
create policy "owner updates requests" on public.portal_requests for update to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- A customer sends a fault report or a quote answer, only for a site shared with them.
create or replace function public.portal_request(p_kind text, p_project text, p_door text default null, p_file text default null,
  p_quote text default null, p_quote_ref text default null, p_text text default null, p_photo text default null,
  p_name text default null, p_decision text default null, p_signature text default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare code text; mail text; rid uuid;
begin
  if public.my_role() <> 'customer' then raise exception 'Only customers send these'; end if;
  code := public.my_code();
  if not exists (select 1 from public.projects p where p.id = p_project and not p.deleted
      and upper(coalesce(p.data->>'customerCode', '')) = upper(code) and coalesce((p.data->>'portalShare')::boolean, false)) then
    raise exception 'That site is not shared with you';
  end if;
  if p_kind = 'quote' and (p_decision is null or coalesce(trim(p_name), '') = '') then raise exception 'Type your name and choose accept or decline'; end if;
  if p_kind = 'fault' and coalesce(trim(p_text), '') = '' then raise exception 'Describe the fault'; end if;
  if p_photo is not null and p_photo not like 'portal/' || auth.uid()::text || '/%' then raise exception 'Photo not allowed'; end if;
  select email into mail from public.app_users where user_id = auth.uid();
  insert into public.portal_requests (kind, customer_code, project_id, door_id, file_id, quote_id, quote_ref, text, photo, name, decision, signature, by_email)
  values (p_kind, upper(code), p_project, p_door, p_file, p_quote, p_quote_ref, left(p_text, 4000), p_photo, left(p_name, 200), p_decision, left(p_signature, 200000), mail)
  returning id into rid;
  return rid;
end $$;
grant execute on function public.portal_request(text, text, text, text, text, text, text, text, text, text, text) to authenticated;

-- Fault photos: a customer may add files only under portal/<their user id>/ and read them back; staff read all media already.
drop policy if exists "customers add fault photos" on storage.objects;
create policy "customers add fault photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.my_role() = 'customer' and name like 'portal/' || auth.uid()::text || '/%');
drop policy if exists "customers read own fault photos" on storage.objects;
create policy "customers read own fault photos" on storage.objects for select to authenticated
  using (bucket_id = 'media' and public.my_role() = 'customer' and name like 'portal/' || auth.uid()::text || '/%');

-- Portal data, second version: adds the drawing / service of each door, door logbooks and shared quotes.
create or replace function public.portal_data() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id, 'site', p.data->>'site', 'address', p.data->>'address', 'client', p.data->>'client', 'date', p.data->>'date',
    'doors', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', d.id, 'pinNo', d.data->'pinNo', 'ref', d.data->>'ref', 'location', d.data->>'location',
        'doorType', d.data->>'doorType', 'status', d.data->>'status', 'inspectedOn', d.data->>'inspectedOn', 'nextDue', d.data->>'nextDue',
        'sourceDoorId', d.data->>'sourceDoorId', 'createdAt', d.data->>'createdAt', 'planId', d.data->>'planId',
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

-- Customers may open the reports, certificates, RAMS, logbooks and shared quotes of their shared sites.
drop policy if exists "customers read shared files" on storage.objects;
create policy "customers read shared files" on storage.objects for select to authenticated using (
  bucket_id = 'media' and public.my_role() = 'customer' and exists (
    select 1 from public.files f join public.projects p on p.id = f.project_id
    where f.data->'blob'->>'__blob' = name and not f.deleted and not p.deleted
      and f.data->>'folder' in ('Reports', 'Certificates', 'RAMS', 'Logbooks', 'Quotes')
      and upper(coalesce(p.data->>'customerCode', '')) = upper(public.my_code())
      and coalesce((p.data->>'portalShare')::boolean, false)));

select 'Customer portal extras ready' as result;
