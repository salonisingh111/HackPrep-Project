import type { SupabaseClient } from "@supabase/supabase-js";
import type { WorkspaceLoadStatus, WorkspaceSetupHealth } from "./types";

const EXPECTED_TABLES = [
  "workspace_projects",
  "workspace_tasks",
  "task_subtasks",
  "task_comments",
  "workspace_milestones",
  "documents",
  "document_versions",
  "checkins",
  "activity_events",
  "submission_items",
  "judging_criteria",
  "workspace_member_availability",
] as const;

const EXPECTED_FUNCTIONS = [
  "is_project_member",
  "is_project_editor",
  "is_project_owner",
  "create_workspace_project_from_blueprint",
  "create_manual_workspace_project",
  "get_workspace_overview_summary",
] as const;

export function classifyWorkspaceError(
  code?: string | null,
  message?: string | null,
  httpStatus?: number
): Exclude<WorkspaceLoadStatus, "ok"> {
  const c = (code ?? "").toUpperCase();
  const msg = (message ?? "").toLowerCase();

  if (
    httpStatus === 401 ||
    c === "PGRST301" ||
    msg.includes("jwt expired") ||
    msg.includes("invalid jwt") ||
    msg.includes("not authenticated")
  ) {
    return "auth_expired";
  }

  if (
    c === "PGRST205" ||
    c === "PGRST202" ||
    c === "PGRST204" ||
    c === "42P01" ||
    c === "42883" ||
    c === "42703" ||
    msg.includes("could not find the table") ||
    msg.includes("could not find the function") ||
    msg.includes("does not exist") ||
    msg.includes("schema cache")
  ) {
    return "setup_missing";
  }

  return "server_error";
}

export function emptySetupHealth(): WorkspaceSetupHealth {
  return {
    tables: EXPECTED_TABLES.map((name) => ({ name, exists: false, rlsEnabled: false })),
    functions: EXPECTED_FUNCTIONS.map((name) => ({ name, exists: false })),
    missingTables: [...EXPECTED_TABLES],
    missingFunctions: [...EXPECTED_FUNCTIONS],
  };
}

export async function probeWorkspaceSetupHealth(client: SupabaseClient): Promise<WorkspaceSetupHealth> {
  const { data: rpcData, error: rpcErr } = await client.rpc("get_workspace_setup_status");
  if (!rpcErr && rpcData && typeof rpcData === "object") {
    const raw = rpcData as {
      tables?: { name: string; exists: boolean; rlsEnabled: boolean }[];
      functions?: { name: string; exists: boolean }[];
    };
    const tables = Array.isArray(raw.tables) ? raw.tables : [];
    const functions = Array.isArray(raw.functions) ? raw.functions : [];
    return {
      tables,
      functions,
      missingTables: tables.filter((t) => !t.exists).map((t) => t.name),
      missingFunctions: functions.filter((f) => !f.exists).map((f) => f.name),
    };
  }

  // Fallback check if migration 0020 (get_workspace_setup_status) is not applied yet
  const tableChecks = await Promise.all(
    EXPECTED_TABLES.map(async (name) => {
      const { error } = await client.from(name).select("id").limit(1);
      const isMissing = Boolean(error && classifyWorkspaceError(error.code, error.message) === "setup_missing");
      return { name, exists: !isMissing, rlsEnabled: !isMissing };
    })
  );

  const { error: helperErr } = await client.rpc("is_project_member", {
    p_project_id: "00000000-0000-0000-0000-000000000000",
  });
  const hasHelper = !(helperErr && classifyWorkspaceError(helperErr.code, helperErr.message) === "setup_missing");
  const fnChecks = EXPECTED_FUNCTIONS.map((name) => ({
    name,
    exists: name === "is_project_member" ? hasHelper : false,
  }));

  return {
    tables: tableChecks,
    functions: fnChecks,
    missingTables: tableChecks.filter((t) => !t.exists).map((t) => t.name),
    missingFunctions: fnChecks.filter((f) => !f.exists).map((f) => f.name),
  };
}
