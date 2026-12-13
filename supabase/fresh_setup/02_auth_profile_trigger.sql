-- Modifies the database. Run after 01_baseline_profiles.sql and before allowing
-- signup. The role-request migration's BEFORE INSERT profile trigger will run
-- after this Auth trigger inserts a row, once that migration has been applied.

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
