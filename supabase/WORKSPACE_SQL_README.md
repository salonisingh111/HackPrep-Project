# Project Workspace Database Setup (Supabase SQL Editor)

All Project Workspace migrations (`0014` through `0020`) are safe and idempotent (`CREATE TABLE IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, `DROP POLICY IF EXISTS` before `CREATE POLICY`), and end with `NOTIFY pgrst, 'reload schema';`.

## Exact Run Order

### Option A — Single Combined File (Recommended)
1. Open **Supabase Dashboard → SQL Editor → New query**.
2. Paste and run **`supabase/PROJECT_WORKSPACE_COMBINED_SETUP.sql`** (contains `0014` through `0020` in exact order).
3. *(If running from a completely blank database without `0001`–`0013`, run `supabase/FULL_SETUP_SQL_EDITOR.sql` instead.)*

### Option B — Individual Migration Files in Order
Run these files one by one in Supabase SQL Editor if you prefer granular execution:
1. `supabase/migrations/0014_project_workspace_foundation.sql`
2. `supabase/migrations/0015_workspace_board_enhancements.sql`
3. `supabase/migrations/0016_workspace_overview_aggregates.sql`
4. `supabase/migrations/0017_workspace_docs_realtime.sql`
5. `supabase/migrations/0018_workspace_activity_enhancements.sql`
6. `supabase/migrations/0019_workspace_submission_enhancements.sql`
7. `supabase/migrations/0020_workspace_setup_status_and_reload.sql`

## Expected Empty-List Behavior Under RLS
After running the SQL setup:
- Querying `workspace_projects` as a newly signed-in user returns HTTP `200` with `[]` (empty array), never `PGRST205` or `403`.
- Admins (`ADMIN_EMAILS` or `app_metadata.role = 'admin'`) can inspect live table, function, and RLS status in the collapsed **Setup status (visible to admins only)** panel on `/project-workspace`.
