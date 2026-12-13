-- Modifies the database. Run before 20261206000000_workspace_modules.sql.
-- The project's PostgREST schema list in supabase/config.toml excludes private.

create schema private authorization postgres;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
revoke create on schema private from public, anon, authenticated;

-- Workspace migration creates helpers in this schema and grants EXECUTE only
-- to authenticated for the policy helpers it intends clients to call. Trigger
-- functions remain trigger-only. No private functions are exposed via Data API.
