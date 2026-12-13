# Fresh Supabase setup package

This package prepares a completely new Supabase project for the current BugTrack application. It does not connect to Supabase or execute SQL. Review each script before pasting it into Dashboard → SQL Editor.

## Execution order

1. `00_preflight_audit.sql` — read only. Run first. Missing BugTrack objects are expected on a clean project. Confirm Supabase Auth and Storage schemas are available.
2. `01_baseline_profiles.sql` — modifies the database. Creates `public.profiles`, baseline RLS, self-read policy, and limited table grants.
3. `02_auth_profile_trigger.sql` — modifies the database. Adds the Auth user profile function and trigger. Do not allow public signup until the full migration sequence is complete.
4. `03_private_schema.sql` — modifies the database. Creates `private` and prevents API roles from creating objects there.
5. Run `../migrations/20261205000000_role_requests.sql`.
6. Run `../migrations/20261206000000_workspace_modules.sql`.
7. Run `../migrations/20261206010000_submission_workflow.sql`.
8. Run `../migrations/20261208000000_project_task_improvements.sql`.
9. `04_post_migration_cleanup.sql` — modifies the database by dropping only the unused legacy `public.create_workspace_submission(uuid,text,text)` function. It uses no `CASCADE`; unexpected dependencies stop the statement.
10. `05_database_verification.sql` — read only. Review the returned schema, functions, triggers, RLS, policies, grants and bucket.
11. Create the intended users through Supabase Auth, verify their emails and profile requests, then prepare the UUIDs for `06_initial_role_provisioning.sql`.
12. Replace all three UUID placeholders and review each email/UUID/request pair. Run the role provisioning script only for verified identities. Re-run `05_database_verification.sql` and inspect the three profile rows.

The four original migrations remain authoritative for workspace tables, policies, storage, and application-facing functions. The baseline scripts do not duplicate their table or function definitions.

## Manual Supabase Dashboard configuration

- Use the project API URL and publishable key in the app environment. Never put a service-role key in frontend code.
- Enable Email signups. Configure the Auth Site URL and exact `/auth/callback` redirect URLs for each environment.
- For the current prototype behavior, disable email confirmation if immediate signup sessions are wanted. Otherwise configure email delivery and confirm signup behavior before launch.
- Configure SMTP/email delivery for password recovery. Enable Google only if required, with its provider credentials and allowed redirects.
- Keep the Data API exposed schema list to `public` and `graphql_public`; do not add `private` unnecessarily. The checked-in `supabase/config.toml` already lists those schemas.
- Do not accept public signups until all scripts and verification have succeeded.

## Profile schema and trigger notes

The app and role-request migration require `id`, `full_name`, `avatar_url`, `role`, `created_at`, `updated_at`, `requested_role`, and `approval_status`. The baseline creates the first six; migration `20261205000000_role_requests.sql` adds the last two and their checks. The `role` check uses only the three roles accepted by the app. The Auth trigger copies bounded name/avatar metadata, never assigns a role, and inserts with `ON CONFLICT (id) DO NOTHING`.

The Auth trigger is `AFTER INSERT ON auth.users`; it inserts into `public.profiles`. The role-request migration creates a `BEFORE INSERT OR UPDATE` profile trigger named `zzzz_profiles_enforce_role_approval`. That profile trigger runs during the insert and clears role, sets pending status, and copies a validated requested role from Auth metadata. There is no duplicate profile trigger in the scripts: script 02 replaces the one expected trigger name before creating it. Since this package targets a new project, do not add a second Auth profile trigger under another name.

The Auth trigger function is `SECURITY DEFINER` with an empty `search_path`, schema-qualified table references, and execute privileges revoked from API roles. Supabase SQL Editor must run it as the postgres owner so that its definer can insert despite profile RLS.

## Creating and provisioning the three accounts

Create these accounts through the app signup flow or Supabase Auth user interface, with the corresponding requested role:

- `hunz.njm@gmail.com` — administrator request
- `syfozi.fawad857@gmail.com` — tester request
- `hafizaummehani.uh@gmail.com` — developer request

Do not insert into `auth.users`. Verify each mailbox, Auth user UUID, email, matching profile UUID, requested role, null current role, and pending approval status. Replace the UUID placeholders in `06_initial_role_provisioning.sql` only after those checks. Its blocks require SQL Editor `current_user = 'postgres'`, require a verified email and exact email/UUID/request/state match, and perform a conditional one-row approval. A second run fails the pending/null-role guard instead of silently changing an already approved account.

The SQL guard establishes that the statements execute as the trusted database owner; it cannot prove which human is using the Dashboard. Restrict Dashboard/database-owner access to trusted operators and do not publish this script as an app endpoint.

## Script classification and rerun guidance

- Read only: `00_preflight_audit.sql`, `05_database_verification.sql`.
- Modifies database: `01_baseline_profiles.sql`, `02_auth_profile_trigger.sql`, `03_private_schema.sql`, `04_post_migration_cleanup.sql`, `06_initial_role_provisioning.sql`, and all four original migrations.
- Scripts 01 and 03 are intended once on a clean project. They are not written as general repair migrations. Do not rerun blindly.
- Script 02 replaces the named trigger/function and drops/recreates the named Auth trigger. Rerun only when deliberately repairing that exact trigger on this fresh project.
- Run the four existing migrations once, in the listed order. Several statements are additive/idempotent, but that does not make the whole migration sequence safe to rerun after a partial failure.
- Script 04 drops one specific RPC. Do not run it against a database that may have external consumers. If it reports a dependency, stop and review rather than adding `CASCADE`.
- Script 06 is state-guarded and each block is independent. If a block fails, verify that account and profile state before retrying; do not change the guard to force approval.

## Recovery if a script fails

Stop at the first error and read the entire SQL Editor error. Do not continue to later scripts. Use `00_preflight_audit.sql` to inspect the actual objects. For a fresh project with a partial setup, resolve only the failed statement's cause, then have a database operator review whether the script can safely continue from that state. Do not drop/recreate tables or triggers without checking dependent data and policies. If an original migration partially applied, inspect its tables, functions, policies, and triggers before deciding whether to resume or rebuild the empty project.

## Verification checklist

- `profiles.id` is a UUID PK and FK to `auth.users.id`; all eight expected profile columns exist after migration 0500.
- Exactly one `on_auth_user_created` trigger calls `public.handle_new_user()` on `auth.users`.
- Exactly one `zzzz_profiles_enforce_role_approval` trigger exists on profiles.
- A newly created Auth account produces one profile with null `role` and `approval_status='pending'`; a valid requested role is copied without approval.
- All ten public tables exist with RLS enabled. Review every policy row; permissive policies combine with OR.
- Workspace RPCs used by the app exist and execution grants match the migrations. `create_workspace_submission` should be absent after cleanup.
- `private` is not exposed through the Data API; authenticated has usage but not CREATE, and only intended helper functions are executable.
- `project-files` is private, limited to 52,428,800 bytes, and has the expected MIME allowlist. Confirm Storage policies use the first object path segment as a project UUID.
- The three approved profile rows match the verified emails, UUIDs, and intended roles.

## Known blocker and scope limit

The original migrations are preserved unchanged. On a fresh project, `03_private_schema.sql` supplies the missing schema prerequisite. The obsolete `create_workspace_submission()` RPC is incompatible with the later task guard and is unused by current runtime code; script 04 removes it after all migrations. The generated TypeScript type still lists that obsolete RPC, but it is not a runtime dependency and application code was intentionally left unchanged.

No live Supabase state was inspected. This package is designed for an empty project; do not apply it to the prior project or any database containing unknown objects/data without a separate live audit.
