-- Add profiles for existing Auth users that predate the profile trigger.
-- Run after 20261205000000_role_requests.sql so role requests are validated
-- and approval_status is guarded by enforce_profile_role_approval().
-- Existing profiles and approved roles are left untouched.

insert into public.profiles (id, full_name, avatar_url, role, requested_role, approval_status)
select
  u.id,
  nullif(left(btrim(coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', '')), 200), ''),
  nullif(left(btrim(coalesce(u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture', '')), 2048), ''),
  null,
  case
    when u.raw_user_meta_data ->> 'requested_role' in ('administrator','tester','developer')
      then u.raw_user_meta_data ->> 'requested_role'
    else null
  end,
  'pending'
from auth.users u
on conflict (id) do nothing;

notify pgrst, 'reload schema';
