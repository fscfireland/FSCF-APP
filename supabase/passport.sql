-- FSCF Ireland Ltd door passport (27 Dec 2026). Run once in Supabase › SQL Editor, after mfa.sql.
-- Anyone who scans a door's QR label (without signing in) sees only: door number, fire rating, last inspected, next inspection
-- due, FSCF Ireland Ltd's phone and website. Only for sites the owner has switched the passport on for. No prices, no defects,
-- no results, no site details. The app writes the rows; the public can only read one door at a time through door_passport_get.
create table if not exists public.door_passport (
  id text primary key,          -- the door's id (each service's copy of the door has its own row)
  tag text default '',          -- numbered QR label (000123), if fitted
  project_id text,
  ref text, rating text, last_inspected text, next_due text,
  company text, phone text, web text,
  updated_at timestamptz default now()
);
create index if not exists door_passport_tag on public.door_passport (tag);
alter table public.door_passport enable row level security;
drop policy if exists staff_all on public.door_passport;
create policy staff_all on public.door_passport for all to authenticated using (public.is_staff() and public.mfa_ok()) with check (public.is_staff() and public.mfa_ok());
grant select, insert, update, delete on public.door_passport to authenticated;

create or replace function public.door_passport_get(p_key text) returns jsonb
language sql stable security definer set search_path = public as $$
  select to_jsonb(x) from (
    select ref, rating, last_inspected, next_due, company, phone, web
    from public.door_passport
    where p_key <> '' and (id = p_key or (tag <> '' and tag = p_key))
    order by updated_at desc limit 1
  ) x
$$;
grant execute on function public.door_passport_get(text) to anon, authenticated;
