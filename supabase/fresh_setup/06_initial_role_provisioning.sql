-- PRIVILEGED MODIFICATION. Do not run until each account has been created via
-- Supabase Auth, email verified, and its UUID/request shown in public.profiles
-- has been independently checked. Replace each UUID placeholder first.
-- Run only as the Supabase SQL Editor postgres operator. Never expose this as
-- an application/API action.

do $$
declare target_id uuid := 'REPLACE_WITH_ADMIN_AUTH_USER_UUID';
begin
  if current_user <> 'postgres' then raise exception 'Run only as the trusted SQL Editor postgres operator'; end if;
  if not exists (
    select 1 from auth.users u join public.profiles p on p.id=u.id
    where u.id=target_id and lower(u.email)=lower('hunz.njm@gmail.com')
      and u.email_confirmed_at is not null
      and p.requested_role='administrator' and p.role is null and p.approval_status='pending'
  ) then raise exception 'Administrator identity, verified email, request, or pending profile state did not match'; end if;
  update public.profiles set role='administrator',approval_status='approved',updated_at=now()
  where id=target_id and requested_role='administrator' and role is null and approval_status='pending';
  if not found then raise exception 'Administrator profile was not updated'; end if;
end $$;

do $$
declare target_id uuid := 'REPLACE_WITH_TESTER_AUTH_USER_UUID';
begin
  if current_user <> 'postgres' then raise exception 'Run only as the trusted SQL Editor postgres operator'; end if;
  if not exists (
    select 1 from auth.users u join public.profiles p on p.id=u.id
    where u.id=target_id and lower(u.email)=lower('syfozi.fawad857@gmail.com')
      and u.email_confirmed_at is not null
      and p.requested_role='tester' and p.role is null and p.approval_status='pending'
  ) then raise exception 'Tester identity, verified email, request, or pending profile state did not match'; end if;
  update public.profiles set role='tester',approval_status='approved',updated_at=now()
  where id=target_id and requested_role='tester' and role is null and approval_status='pending';
  if not found then raise exception 'Tester profile was not updated'; end if;
end $$;

do $$
declare target_id uuid := 'REPLACE_WITH_DEVELOPER_AUTH_USER_UUID';
begin
  if current_user <> 'postgres' then raise exception 'Run only as the trusted SQL Editor postgres operator'; end if;
  if not exists (
    select 1 from auth.users u join public.profiles p on p.id=u.id
    where u.id=target_id and lower(u.email)=lower('hafizaummehani.uh@gmail.com')
      and u.email_confirmed_at is not null
      and p.requested_role='developer' and p.role is null and p.approval_status='pending'
  ) then raise exception 'Developer identity, verified email, request, or pending profile state did not match'; end if;
  update public.profiles set role='developer',approval_status='approved',updated_at=now()
  where id=target_id and requested_role='developer' and role is null and approval_status='pending';
  if not found then raise exception 'Developer profile was not updated'; end if;
end $$;
