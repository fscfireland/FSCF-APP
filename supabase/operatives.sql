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

select 'Operatives ready' as result;
