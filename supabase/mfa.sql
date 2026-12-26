-- FSCF Ireland Ltd app: two-step sign-in (v0.144.0, 26 Dec 2026)
-- Run once in Supabase › SQL Editor (safe to run again).
-- For any account that has turned on two-step sign-in (an authenticator app), the database only accepts a session that has
-- passed the 6-digit code (token aal = 'aal2'). Accounts without it carry on as before.
-- Supabase guide: Multi-Factor Authentication, "Enforce rules for MFA logins" (restrictive RLS policies on auth.jwt()->>'aal').

create or replace function public.mfa_ok() returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
      or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified');
$$;
grant execute on function public.mfa_ok() to authenticated;

do $$
declare t text;
begin
  foreach t in array array['projects','plans','doors','photos','files','quotes','settings','app_users','portal_activity','timesheet_events','portal_requests'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop policy if exists mfa_required on public.%I', t);
      execute format('create policy mfa_required on public.%I as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok())', t);
    end if;
  end loop;
end $$;

-- photos, drawings and files (storage bucket media and portal photos)
drop policy if exists mfa_required on storage.objects;
create policy mfa_required on storage.objects as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok());

select 'Two-step sign-in rules are on' as result;
