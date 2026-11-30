-- FSCF Ireland app: database for the online version.
-- Run once in Supabase › SQL Editor › New query › paste › Run. Safe to run again.
-- Project: https://zjvgssnjkosqgsixnisn.supabase.co (West EU, Ireland)
--
-- Design: one table per store the app keeps on the phone (projects, plans, doors, photos, files, quotes, settings).
-- Each row = the app's record as JSON in `data`, with its id, project and updatedAt. Deletes are kept as `deleted`.
-- Merging across devices, never overwriting (CLAUDE.md "Several devices"): an update with an OLDER updated_at than
-- the row already holds is ignored by the keep_newer trigger, so the newer copy always wins.
-- Photos, drawings and PDFs go in the private storage bucket `media`.
-- Who can see what: the owner and operatives (staff) see the app data; customers get their own portal views later.

-- 1. People and roles --------------------------------------------------------------------------------------------
create table if not exists public.app_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'operative', 'customer')),
  name text,
  email text,
  customer_code text,
  created_at timestamptz not null default now()
);
alter table public.app_users enable row level security;

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.app_users where user_id = auth.uid()
$$;
create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() = 'owner', false)
$$;
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('owner', 'operative'), false)
$$;

-- The first person to call this after signing in becomes the owner (only works while there is no owner yet).
create or replace function public.claim_owner(p_name text default null) returns text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if exists (select 1 from public.app_users where role = 'owner') then raise exception 'The owner is already set'; end if;
  insert into public.app_users (user_id, role, name, email)
  values (auth.uid(), 'owner', p_name, (select email from auth.users where id = auth.uid()));
  return 'owner';
end $$;

drop policy if exists "own row or owner" on public.app_users;
create policy "own row or owner" on public.app_users for select to authenticated
  using (user_id = auth.uid() or public.is_owner());
drop policy if exists "owner manages people" on public.app_users;
create policy "owner manages people" on public.app_users for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- 2. App data: one table per store, newer copy always wins ---------------------------------------------------------
create or replace function public.keep_newer() returns trigger
language plpgsql as $$
begin
  if new.updated_at < old.updated_at then
    return old; -- an older copy from another device: keep what is here
  end if;
  new.updated_by := auth.uid();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['projects', 'plans', 'doors', 'photos', 'files', 'quotes', 'settings'] loop
    execute format($f$
      create table if not exists public.%I (
        id text primary key,
        project_id text,
        data jsonb not null default '{}'::jsonb,
        deleted boolean not null default false,
        updated_at timestamptz not null default now(),
        updated_by uuid default auth.uid()
      )$f$, t);
    execute format('create index if not exists %I on public.%I (updated_at)', t || '_updated_idx', t);
    execute format('create index if not exists %I on public.%I (project_id)', t || '_project_idx', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists staff_all on public.%I', t);
    execute format('create policy staff_all on public.%I for all to authenticated using (public.is_staff()) with check (public.is_staff())', t);
    execute format('drop trigger if exists keep_newer on public.%I', t);
    execute format('create trigger keep_newer before update on public.%I for each row execute function public.keep_newer()', t);
  end loop;
end $$;

-- 3. Customer portal activity log (sign-ins, sites and doors viewed, downloads) -----------------------------------
create table if not exists public.portal_activity (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid(),
  customer_code text,
  action text not null,
  site_id text,
  door_id text,
  detail text,
  at timestamptz not null default now()
);
alter table public.portal_activity enable row level security;
drop policy if exists "log own activity" on public.portal_activity;
create policy "log own activity" on public.portal_activity for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "owner reads activity" on public.portal_activity;
create policy "owner reads activity" on public.portal_activity for select to authenticated using (public.is_owner());

-- 4. Timesheets (roadmap): sign in / out and service start / end, with GPS ----------------------------------------
create table if not exists public.timesheet_events (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('sign_in', 'sign_out', 'service_start', 'service_end')),
  at timestamptz not null default now(),
  project_id text,
  plan_id text,
  lat double precision,
  lng double precision,
  accuracy_m double precision,
  note text
);
alter table public.timesheet_events enable row level security;
drop policy if exists "add own times" on public.timesheet_events;
create policy "add own times" on public.timesheet_events for insert to authenticated with check (user_id = auth.uid() and public.is_staff());
drop policy if exists "see own times or owner" on public.timesheet_events;
create policy "see own times or owner" on public.timesheet_events for select to authenticated using (user_id = auth.uid() or public.is_owner());

-- 5. Storage for photos, drawings and PDFs (private) ---------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('media', 'media', false) on conflict (id) do nothing;
drop policy if exists "staff read media" on storage.objects;
create policy "staff read media" on storage.objects for select to authenticated using (bucket_id = 'media' and public.is_staff());
drop policy if exists "staff add media" on storage.objects;
create policy "staff add media" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_staff());
drop policy if exists "staff update media" on storage.objects;
create policy "staff update media" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_staff());
drop policy if exists "owner deletes media" on storage.objects;
create policy "owner deletes media" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_owner());

-- 6. Let signed-in users reach the tables (newer Supabase projects don't open new tables to the API by themselves).
--    Row Level Security above still decides what each person may see or change; anon (not signed in) gets nothing.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;

-- 7. Operatives (roadmap 3, 30 Nov 2026): the owner adds people by email; prices and business records stay owner-only.
-- The owner adds or removes an operative (or later a customer). The person must have tapped Create account first.
create or replace function public.set_person(p_email text, p_role text, p_name text default null) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if not public.is_owner() then raise exception 'Only the owner can do this'; end if;
  if p_role not in ('operative', 'customer', 'none') then raise exception 'Unknown role'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is null then raise exception 'No account with that email yet: ask them to open the app and tap Create account first'; end if;
  if uid = auth.uid() then raise exception 'That is your own account (the owner)'; end if;
  if p_role = 'none' then delete from public.app_users where user_id = uid; return 'removed'; end if;
  insert into public.app_users (user_id, role, name, email) values (uid, p_role, nullif(trim(p_name), ''), lower(trim(p_email)))
  on conflict (user_id) do update set role = excluded.role, name = coalesce(excluded.name, public.app_users.name), email = excluded.email;
  return p_role;
end $$;
grant execute on function public.set_person(text, text, text) to authenticated;

-- Quotes and invoices: owner only.
drop policy if exists staff_all on public.quotes;
drop policy if exists owner_all on public.quotes;
create policy owner_all on public.quotes for all to authenticated using (public.is_owner()) with check (public.is_owner());

-- Settings: the workbook, invoice marks, customer names, calendar links and workbook archives are owner only.
drop policy if exists staff_all on public.settings;
drop policy if exists staff_settings on public.settings;
create policy staff_settings on public.settings for all to authenticated
  using (public.is_owner() or (public.is_staff() and id not in ('quoteBook', 'bizMarks', 'bizNames', 'calSync') and coalesce(data->>'kind', '') <> 'bookArchive'))
  with check (public.is_owner() or (public.is_staff() and id not in ('quoteBook', 'bizMarks', 'bizNames', 'calSync') and coalesce(data->>'kind', '') <> 'bookArchive'));

-- My files (training, tool photos, ladder check PDFs): owner only.
drop policy if exists staff_all on public.files;
drop policy if exists staff_files on public.files;
create policy staff_files on public.files for all to authenticated
  using (public.is_owner() or (public.is_staff() and coalesce(project_id, '') <> 'library'))
  with check (public.is_owner() or (public.is_staff() and coalesce(project_id, '') <> 'library'));


select 'FSCF database ready' as result;
