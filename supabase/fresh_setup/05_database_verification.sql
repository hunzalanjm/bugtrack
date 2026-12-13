-- READ ONLY. Run after all setup migrations and cleanup.

select table_name,column_name,data_type,is_nullable,column_default
from information_schema.columns
where table_schema='public' and table_name in
 ('profiles','projects','project_members','tasks','task_assignments','submissions','submission_files','bug_reports','test_results','project_files')
order by table_name,ordinal_position;

select n.nspname||'.'||c.relname as table_name,k.conname,k.contype,pg_get_constraintdef(k.oid) as definition
from pg_constraint k join pg_class c on c.oid=k.conrelid join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in
 ('profiles','projects','project_members','tasks','task_assignments','submissions','submission_files','bug_reports','test_results','project_files')
order by table_name,k.conname;

select schemaname,tablename,indexname,indexdef
from pg_indexes
where schemaname='public' and tablename in
 ('profiles','projects','project_members','tasks','task_assignments','submissions','submission_files','bug_reports','test_results','project_files')
order by tablename,indexname;

select n.nspname as schema_name,p.proname as function_name,
       pg_get_function_identity_arguments(p.oid) as arguments,
       pg_get_function_result(p.oid) as result_type,
       p.prosecdef as security_definer,p.proconfig as function_settings,
       has_function_privilege('anon',p.oid,'EXECUTE') as anon_can_execute,
       has_function_privilege('authenticated',p.oid,'EXECUTE') as authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname in ('public','private')
  and p.proname in ('handle_new_user','enforce_profile_role_approval','is_workspace_admin',
  'can_access_project','can_access_task','can_view_workspace_profile','create_workspace_submission',
  'submit_workspace_work','withdraw_workspace_submission','review_workspace_submission',
  'delete_workspace_task_safely','delete_workspace_project_safely','guard_workspace_task_update',
  'guard_workspace_project_task_link','guard_bug_report_update','touch_workspace_updated_at')
order by n.nspname,p.proname,arguments;

select event_object_schema as table_schema,event_object_table as table_name,
       trigger_name,event_manipulation,event_object_timing,action_statement
from information_schema.triggers
where (event_object_schema='public' and event_object_table in
 ('profiles','projects','tasks','submissions','bug_reports','project_files'))
   or (event_object_schema='auth' and event_object_table='users')
order by table_schema,table_name,trigger_name,event_manipulation;

select n.nspname as schema_name,c.relname as table_name,c.relrowsecurity as rls_enabled,
       c.relforcerowsecurity as rls_forced
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in
 ('profiles','projects','project_members','tasks','task_assignments','submissions','submission_files','bug_reports','test_results','project_files')
order by c.relname;

select schemaname,tablename,policyname,permissive,roles,cmd,qual,with_check
from pg_policies
where (schemaname='public' and tablename in
 ('profiles','projects','project_members','tasks','task_assignments','submissions','submission_files','bug_reports','test_results','project_files'))
   or (schemaname='storage' and tablename='objects')
order by schemaname,tablename,policyname;

select table_schema,table_name,grantee,privilege_type
from information_schema.role_table_grants
where (table_schema='public' and table_name in
 ('profiles','projects','project_members','tasks','task_assignments','submissions','submission_files','bug_reports','test_results','project_files'))
   or (table_schema='storage' and table_name='objects')
order by table_schema,table_name,grantee,privilege_type;

select id,name,public,file_size_limit,allowed_mime_types
from storage.buckets where id='project-files';

-- Expected absence: obsolete create_workspace_submission after script 04.
select exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.proname='create_workspace_submission') as obsolete_rpc_still_exists;
