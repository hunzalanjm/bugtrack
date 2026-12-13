-- Profile baseline required by the application and 20261205000000_role_requests.sql.
-- Additive and non-destructive: existing rows are retained; missing columns are
-- added without rewriting trusted role data. Apply before the role request migration.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  role text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists full_name text,
  add column if not exists avatar_url text,
  add column if not exists role text,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

-- Fail safely on a pre-existing nonstandard profiles table instead of guessing
-- how to repair its identity key or deleting/rekeying any profile records.
do $$
declare
  id_type text;
  has_primary_key boolean;
  has_auth_user_fk boolean;
begin
  select c.udt_name into id_type
  from information_schema.columns c
  where c.table_schema='public' and c.table_name='profiles' and c.column_name='id';
  if id_type is distinct from 'uuid' then
    raise exception 'public.profiles.id must be uuid before this migration can continue';
  end if;

  select exists (
    select 1 from pg_constraint k
    where k.conrelid='public.profiles'::regclass and k.contype='p'
      and k.conkey=array[(select a.attnum from pg_attribute a where a.attrelid=k.conrelid and a.attname='id')]::smallint[]
  ) into has_primary_key;
  if not has_primary_key then
    if exists(select 1 from public.profiles where id is null)
       or exists(select 1 from public.profiles group by id having count(*)>1) then
      raise exception 'public.profiles.id contains null or duplicate values; review records before adding its primary key';
    end if;
    alter table public.profiles alter column id set not null;
    alter table public.profiles add constraint profiles_pkey primary key (id);
  end if;

  select exists (
    select 1 from pg_constraint k
    where k.conrelid='public.profiles'::regclass and k.contype='f'
      and k.confrelid='auth.users'::regclass
      and k.conkey=array[(select a.attnum from pg_attribute a where a.attrelid=k.conrelid and a.attname='id')]::smallint[]
      and k.confkey=array[(select a.attnum from pg_attribute a where a.attrelid=k.confrelid and a.attname='id')]::smallint[]
  ) into has_auth_user_fk;
  if not has_auth_user_fk then
    alter table public.profiles
      add constraint profiles_id_fkey foreign key (id) references auth.users(id) on delete cascade;
  end if;
end $$;

alter table public.profiles enable row level security;

drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles
  for select to authenticated using (id=(select auth.uid()));

-- Profile reads are needed by the app. Writes are reserved for the trusted
-- Auth trigger and SQL Editor operator; clients cannot insert or update roles.
revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  metadata jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  name_value text;
  avatar_value text;
begin
  name_value := nullif(left(btrim(coalesce(metadata ->> 'full_name', metadata ->> 'name', '')), 200), '');
  avatar_value := nullif(left(btrim(coalesce(metadata ->> 'avatar_url', metadata ->> 'picture', '')), 2048), '');

  -- Never copy role metadata. The later role request trigger will create only
  -- an unapproved request; trusted operators assign profiles.role separately.
  insert into public.profiles (id, full_name, avatar_url, role)
  values (new.id, name_value, avatar_value, null)
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

notify pgrst, 'reload schema';
