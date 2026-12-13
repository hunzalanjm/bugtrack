-- Modifies the database. Fresh-project prerequisite for 20261205000000_role_requests.sql.
-- Expected to run as the Supabase SQL Editor postgres owner.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  role text check (role is null or role in ('administrator','tester','developer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- A user can read only their own row at baseline. The workspace migration later
-- replaces this named policy and adds team/admin reads.
create policy profiles_self_read on public.profiles
  for select to authenticated using (id=(select auth.uid()));

revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;
