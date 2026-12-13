-- Modifies the database. Run after all four existing migrations.
-- The current application has no runtime call to create_workspace_submission;
-- it calls submit_workspace_work. This legacy RPC is incompatible with the
-- later task guard because it does not set bugtrack.submission_write.
-- DROP uses RESTRICT behavior by default; unexpected database dependencies fail.

drop function if exists public.create_workspace_submission(uuid,text,text);
