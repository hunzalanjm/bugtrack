-- READ ONLY. Run before any setup SQL. Missing objects are expected in a clean
-- project; this report does not create or change database objects.

select 'schema' as object_type, s.schema_name, x.is_present
from (values
  ('auth'), ('public'), ('private'), ('storage')
) as s(schema_name)
cross join lateral (select exists(select 1 from information_schema.schemata i where i.schema_name=s.schema_name) as is_present) x;

select t.table_schema, t.table_name, x.is_present
from (values
  ('public','profiles'), ('public','projects'), ('public','project_members'),
  ('public','tasks'), ('public','task_assignments'), ('public','submissions'),
  ('public','submission_files'), ('public','bug_reports'), ('public','test_results'),
  ('public','project_files'), ('auth','users'), ('storage','buckets'), ('storage','objects')
) as t(table_schema,table_name)
cross join lateral (select to_regclass(format('%I.%I',t.table_schema,t.table_name)) is not null as is_present) x
order by t.table_schema,t.table_name;

select c.table_schema,c.table_name,c.column_name,c.data_type,c.is_nullable,c.column_default
from information_schema.columns c
where (c.table_schema='public' and c.table_name in
  ('profiles','projects','project_members','tasks','task_assignments','submissions','submission_files','bug_reports','test_results','project_files'))
   or (c.table_schema='storage' and c.table_name in ('buckets','objects'))
order by c.table_schema,c.table_name,c.ordinal_position;

select n.nspname as schema_name, p.proname as function_name,
       pg_get_function_identity_arguments(p.oid) as arguments,
       pg_get_userbyid(p.proowner) as owner, p.prosecdef as security_definer,
       p.proconfig as function_settings
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where (n.nspname in ('public','private') and p.proname in (
  'handle_new_user','enforce_profile_role_approval','is_workspace_admin',
  'can_access_project','can_access_task','can_view_workspace_profile',
  'create_workspace_submission','submit_workspace_work','withdraw_workspace_submission',
  'review_workspace_submission','delete_workspace_task_safely',
  'delete_workspace_project_safely','guard_workspace_task_update',
  'guard_workspace_project_task_link','guard_bug_report_update','touch_workspace_updated_at'))
   or (n.nspname='public' and p.proname='handle_new_user')
order by n.nspname,p.proname,arguments;

select event_object_schema as table_schema,event_object_table as table_name,
       trigger_name,event_manipulation,event_object_timing,action_orientation,action_statement
from information_schema.triggers
where (event_object_schema='public' and event_object_table in
  ('profiles','projects','project_members','tasks','task_assignments','submissions','submission_files','bug_reports','test_results','project_files'))
   or (event_object_schema='auth' and event_object_table='users')
order by event_object_schema,event_object_table,trigger_name,event_manipulation;

select schemaname,tablename,policyname,permissive,roles,cmd,qual,with_check
from pg_policies
where (schemaname='public' and tablename in
  ('profiles','projects','project_members','tasks','task_assignments','submissions','submission_files','bug_reports','test_results','project_files'))
   or (schemaname='storage' and tablename='objects')
order by schemaname,tablename,policyname;

select n.nspname as schema_name,c.relname as table_name,c.relrowsecurity as rls_enabled,
       c.relforcerowsecurity as rls_forced
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where (n.nspname='public' and c.relname in
  ('profiles','projects','project_members','tasks','task_assignments','submissions','submission_files','bug_reports','test_results','project_files'))
   or (n.nspname='storage' and c.relname='objects')
order by n.nspname,c.relname;

select table_schema,table_name,grantee,privilege_type
from information_schema.role_table_grants
where (table_schema='public' and table_name in
  ('profiles','projects','project_members','tasks','task_assignments','submissions','submission_files','bug_reports','test_results','project_files'))
   or (table_schema='storage' and table_name='objects')
order by table_schema,table_name,grantee,privilege_type;

-- Bucket details are reported by the schema/column inventory above when
-- storage.buckets exists. Query it directly only after confirming that object.

-- Review policy rows carefully: permissive policies combine with OR.
