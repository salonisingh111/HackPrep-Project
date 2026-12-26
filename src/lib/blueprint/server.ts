import "server-only";
import { getDbClient } from "@/lib/notifications/server";
import { loadValidationHistory } from "@/lib/project-validator/server";
import { ensureCentralProject, syncCentralProjectTitle } from "@/lib/projects/central";
import { deriveBlueprintSummary, validateBlueprintSections } from "./schema";
import { normalizeBlueprintContext, normalizeBlueprintStatus, normalizeSectionStatus } from "./normalize";
import {
  INITIAL_SECTION_STATUS,
  type BlueprintProjectContext,
  type BlueprintRevisionEntry,
  type BlueprintSectionStatusMap,
  type BlueprintSections,
  type BlueprintStatus,
  type ImportableValidationSummary,
  type SavedBlueprintRecord,
} from "./types";

function isMissingTableError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return lower.includes("could not find the table") || (lower.includes("relation") && lower.includes("does not exist"));
}

interface RawBlueprintRow {
  id: string;
  user_id: string;
  source_validation_id: string | null;
  source_idea_id: string | null;
  project_context: BlueprintProjectContext;
  sections: unknown;
  section_status: Partial<BlueprintSectionStatusMap> | null;
  status: BlueprintStatus;
  revision: number;
  approved_revision: number | null;
  linked_project_id: string | null;
  linked_workspace_id: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

function mapRow(
  row: RawBlueprintRow,
  revisions: BlueprintRevisionEntry[] = []
): SavedBlueprintRecord | null {
  try {
    const ctx = normalizeBlueprintContext(row.project_context, row.linked_project_id);
    const validated = validateBlueprintSections(row.sections, ctx, { allowUserVerified: true });
    if (!validated.sections) return null;

    return {
      id: String(row.id),
      sourceValidationId: row.source_validation_id ?? null,
      sourceIdeaId: row.source_idea_id ?? null,
      projectContext: ctx,
      sections: validated.sections,
      sectionStatus: normalizeSectionStatus(row.section_status),
      status: normalizeBlueprintStatus(row.status),
      revision: typeof row.revision === "number" && Number.isFinite(row.revision) ? row.revision : 1,
      approvedRevision: typeof row.approved_revision === "number" ? row.approved_revision : null,
      linkedProjectId: row.linked_project_id ?? null,
      linkedWorkspaceId: row.linked_workspace_id ?? null,
      approvedAt: row.approved_at ?? null,
      revisions,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  } catch {
    return null;
  }
}

export async function loadImportableValidations(userId: string): Promise<ImportableValidationSummary[]> {
  try {
    const res = await loadValidationHistory(userId);
    return (res.records ?? []).map((r) => ({
      id: r.id,
      projectId: r.projectId ?? r.input?.projectId ?? null,
      revision: r.revision ?? 1,
      projectName: r.input?.projectName || "Untitled Project",
      domain: r.input?.domain || "Open Innovation",
      verdictLabel: r.report?.verdict?.label || "Validated",
      teamSize: r.input?.teamSize || "2 Members",
      developmentTime: r.input?.developmentTime || "2 Weeks",
      updatedAt: r.updatedAt,
    }));
  } catch {
    return [];
  }
}

export async function countBlueprintsForUser(userId: string): Promise<number> {
  const client = await getDbClient();
  if (!client) return 0;
  const { count, error } = await client
    .from("project_blueprints")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  if (error || typeof count !== "number") return 0;
  return count;
}

export async function loadBlueprintsForUser(
  userId: string
): Promise<{ records: SavedBlueprintRecord[]; missingTables: string[]; error: string | null }> {
  const client = await getDbClient();
  if (!client) return { records: [], missingTables: ["supabase_env_not_configured"], error: null };

  const { data, error } = await client
    .from("project_blueprints")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .limit(40);

  if (error) {
    if (isMissingTableError(error.message)) {
      return { records: [], missingTables: ["project_blueprints"], error: null };
    }
    return { records: [], missingTables: [], error: error.message };
  }

  const records: SavedBlueprintRecord[] = [];
  if (Array.isArray(data)) {
    for (const raw of data as RawBlueprintRow[]) {
      const mapped = mapRow(raw);
      if (mapped) records.push(mapped);
    }
  }
  return { records, missingTables: [], error: null };
}

export async function loadBlueprintById(
  userId: string,
  blueprintId: string
): Promise<{
  record: SavedBlueprintRecord | null;
  errorType: "not_found" | "db_error" | null;
  errorMessage: string | null;
}> {
  const client = await getDbClient();
  if (!client) return { record: null, errorType: "db_error", errorMessage: "Database client unavailable." };

  const { data: row, error } = await client
    .from("project_blueprints")
    .select("*")
    .eq("id", blueprintId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) return { record: null, errorType: "db_error", errorMessage: error.message };
  if (!row) return { record: null, errorType: "not_found", errorMessage: "Blueprint not found." };

  const typed = row as RawBlueprintRow;
  const { data: revRows } = await client
    .from("blueprint_revisions")
    .select("id, revision, sections, project_context, created_at")
    .eq("blueprint_id", blueprintId)
    .order("revision", { ascending: false })
    .limit(20);

  const revisions: BlueprintRevisionEntry[] = [];
  if (Array.isArray(revRows)) {
    for (const rr of revRows as {
      id: string;
      revision: number;
      sections: unknown;
      project_context?: unknown;
      created_at: string;
    }[]) {
      try {
        const ctx = normalizeBlueprintContext(rr.project_context ?? typed.project_context, typed.linked_project_id);
        const v = validateBlueprintSections(rr.sections, ctx, { allowUserVerified: true });
        if (v.sections) {
          revisions.push({
            id: rr.id,
            revision: rr.revision,
            sections: v.sections,
            projectContext: ctx,
            createdAt: rr.created_at,
          });
        }
      } catch {
        // Skip malformed revision entries instead of crashing page load
      }
    }
  }

  const record = mapRow(typed, revisions);
  if (!record) return { record: null, errorType: "db_error", errorMessage: "Stored blueprint schema invalid." };
  return { record, errorType: null, errorMessage: null };
}

export async function createBlueprintRecord(params: {
  userId: string;
  userEmail?: string;
  userName?: string;
  context: BlueprintProjectContext;
  sections: BlueprintSections;
}): Promise<{ id: string | null; projectId: string | null; createdAt: string; updatedAt: string; error: string | null }> {
  const nowIso = new Date().toISOString();
  const client = await getDbClient();
  if (!client) {
    return { id: null, projectId: null, createdAt: nowIso, updatedAt: nowIso, error: "Supabase unavailable." };
  }

  const centralRes = await ensureCentralProject({
    userId: params.userId,
    userEmail: params.userEmail,
    userName: params.userName,
    existingProjectId: params.context.projectId,
    validationId: params.context.sourceValidationId,
    savedIdeaId: params.context.sourceIdeaId,
    title: params.context.projectName,
    domain: params.context.domain,
    ideaSummary: params.sections.summary.mvp_scope || params.context.proposedSolution,
    problemStatement: params.context.problemStatement,
    proposedSolution: params.context.proposedSolution,
    targetUsers: params.context.targetUsers,
    techStack: params.sections.stack.map((s) => s.name).slice(0, 12),
    status: "Planning",
  });
  const linkedProjectId = centralRes.projectId;
  const storedContext: BlueprintProjectContext = {
    ...params.context,
    projectId: linkedProjectId,
  };

  const { data, error } = await client
    .from("project_blueprints")
    .insert({
      user_id: params.userId,
      source_validation_id: params.context.sourceValidationId,
      source_idea_id: params.context.sourceIdeaId,
      linked_project_id: linkedProjectId,
      project_context: storedContext,
      sections: params.sections,
      section_status: INITIAL_SECTION_STATUS,
      status: "draft",
      revision: 1,
      created_at: nowIso,
      updated_at: nowIso,
    })
    .select("id, created_at")
    .single();

  if (error || !data) {
    return {
      id: null,
      projectId: linkedProjectId,
      createdAt: nowIso,
      updatedAt: nowIso,
      error: error?.message ?? "Failed to create blueprint.",
    };
  }

  const bpId = String((data as { id: string }).id);
  await client.from("blueprint_revisions").insert({
    blueprint_id: bpId,
    revision: 1,
    sections: params.sections,
    project_context: storedContext,
  });

  if (linkedProjectId) {
    await ensureCentralProject({
      userId: params.userId,
      existingProjectId: linkedProjectId,
      validationId: params.context.sourceValidationId,
      savedIdeaId: params.context.sourceIdeaId,
      blueprintId: bpId,
      title: params.context.projectName,
      techStack: params.sections.stack.map((s) => s.name).slice(0, 12),
    });
  }

  return {
    id: bpId,
    projectId: linkedProjectId,
    createdAt: String((data as { created_at: string }).created_at),
    updatedAt: nowIso,
    error: null,
  };
}

export async function updateBlueprintRecord(
  userId: string,
  blueprintId: string,
  patch: {
    projectContext?: BlueprintProjectContext;
    sections?: BlueprintSections;
    sectionStatus?: BlueprintSectionStatusMap;
    status?: BlueprintStatus;
    bumpRevision?: boolean;
  }
): Promise<{ updated: boolean; revision: number; updatedAt: string; error: string | null }> {
  const nowIso = new Date().toISOString();
  const client = await getDbClient();
  if (!client) return { updated: false, revision: 1, updatedAt: nowIso, error: "Supabase unavailable." };

  const { data: current } = await client
    .from("project_blueprints")
    .select("id, revision, status, project_context, sections")
    .eq("id", blueprintId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!current) return { updated: false, revision: 1, updatedAt: nowIso, error: "Blueprint not found." };
  const cur = current as {
    revision: number;
    status: BlueprintStatus;
    project_context: BlueprintProjectContext;
    sections: BlueprintSections;
  };

  // Editing an already approved blueprint creates a new revision cleanly
  const shouldBump = Boolean(patch.bumpRevision) || (cur.status === "approved" && Boolean(patch.sections));
  const nextRevision = shouldBump ? cur.revision + 1 : cur.revision;
  const nextCtx = patch.projectContext ?? cur.project_context;
  let nextSections = patch.sections ?? cur.sections;

  if (patch.sections) {
    const validated = validateBlueprintSections(patch.sections, nextCtx, { allowUserVerified: true });
    if (validated.error !== null) {
      return { updated: false, revision: cur.revision, updatedAt: nowIso, error: validated.error };
    }
    const core = {
      stack: validated.sections.stack,
      architecture: validated.sections.architecture,
      database: validated.sections.database,
      apis: validated.sections.apis,
      roadmap: validated.sections.roadmap,
      team: validated.sections.team,
      structure: validated.sections.structure,
    };
    nextSections = { ...core, summary: deriveBlueprintSummary(core, nextCtx) };
  }

  const nextStatus: BlueprintStatus =
    patch.status ?? (cur.status === "approved" && shouldBump ? "saved" : cur.status);

  const updates: Record<string, unknown> = {
    updated_at: nowIso,
    revision: nextRevision,
    status: nextStatus,
  };
  if (patch.projectContext) updates.project_context = nextCtx;
  if (patch.sections) updates.sections = nextSections;
  if (patch.sectionStatus) updates.section_status = patch.sectionStatus;

  const { error } = await client
    .from("project_blueprints")
    .update(updates)
    .eq("id", blueprintId)
    .eq("user_id", userId);

  if (error) return { updated: false, revision: cur.revision, updatedAt: nowIso, error: error.message };

  if (patch.projectContext?.projectName) {
    await syncCentralProjectTitle(userId, nextCtx.projectId, patch.projectContext.projectName);
  }

  if (shouldBump && patch.sections) {
    await client.from("blueprint_revisions").insert({
      blueprint_id: blueprintId,
      revision: nextRevision,
      sections: nextSections,
      project_context: nextCtx,
    });
  }

  return { updated: true, revision: nextRevision, updatedAt: nowIso, error: null };
}

export async function deleteBlueprintRecord(
  userId: string,
  blueprintId: string
): Promise<{ deleted: boolean; deletedTitle?: string; error: string | null }> {
  const client = await getDbClient();
  if (!client) return { deleted: false, error: "Supabase unavailable." };

  const { data, error } = await client
    .from("project_blueprints")
    .delete()
    .eq("id", blueprintId)
    .eq("user_id", userId)
    .select("id, project_context")
    .maybeSingle();

  if (error) return { deleted: false, error: error.message };
  if (!data) return { deleted: false, error: "Blueprint not found." };
  const ctx = (data as { project_context?: { projectName?: string } | null }).project_context;
  return { deleted: true, deletedTitle: ctx?.projectName || "Technical Blueprint", error: null };
}

export interface HandoffTaskInput {
  title: string;
  phase: string;
  assignee_label: string;
  priority: "low" | "medium" | "high";
  due_date: string | null;
}

export async function executeAtomicBlueprintHandoff(params: {
  userId: string;
  blueprintId: string;
  projectTitle: string;
  ideaSummary: string;
  keepLinked: boolean;
  tasks: HandoffTaskInput[];
}): Promise<{
  projectId: string | null;
  workspaceId: string | null;
  insertedCount: number;
  error: string | null;
}> {
  const client = await getDbClient();
  if (!client) {
    return { projectId: null, workspaceId: null, insertedCount: 0, error: "Supabase unavailable." };
  }

  const { data, error } = await client.rpc("approve_blueprint_to_workspace", {
    p_blueprint_id: params.blueprintId,
    p_user_id: params.userId,
    p_project_title: params.projectTitle,
    p_idea_summary: params.ideaSummary,
    p_keep_linked: params.keepLinked,
    p_tasks: params.tasks,
  });

  if (error) {
    return {
      projectId: null,
      workspaceId: null,
      insertedCount: 0,
      error: isMissingTableError(error.message) || error.message.toLowerCase().includes("function")
        ? "Run migration 0012_technical_blueprint.sql (in supabase/FULL_SETUP_SQL_EDITOR.sql) to enable atomic Workspace handoff."
        : error.message,
    };
  }

  const res = (data ?? {}) as {
    project_id?: string;
    workspace_id?: string;
    inserted_count?: number;
  };
  return {
    projectId: res.project_id ?? null,
    workspaceId: res.workspace_id ?? null,
    insertedCount: res.inserted_count ?? params.tasks.length,
    error: null,
  };
}
