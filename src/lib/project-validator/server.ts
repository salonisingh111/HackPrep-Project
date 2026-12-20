import type { DiscoveryIdea } from "@/lib/idea-discovery/types";
import { getDbClient } from "@/lib/notifications/server";
import { ensureCentralProject, syncCentralProjectTitle } from "@/lib/projects/central";
import { validateValidationReportJson } from "./schema";
import type {
  ImportableDiscoveryIdea,
  ProjectValidationReport,
  ProjectValidatorInput,
  SavedValidationRecord,
  ValidationRevisionEntry,
  ValidationStatus,
} from "./types";

// Uses shared getDbClient() from notifications/server

function isMissingColumnError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return lower.includes("column") && (lower.includes("does not exist") || lower.includes("schema cache"));
}

function isMissingTableError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return lower.includes("could not find the table") || (lower.includes("relation") && lower.includes("does not exist"));
}

export async function loadImportableDiscoveryIdeas(userId: string): Promise<ImportableDiscoveryIdea[]> {
  const client = await getDbClient();
  if (!client) return [];

  const { data, error } = await client
    .from("saved_ideas")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(40);

  if (error || !Array.isArray(data)) return [];

  const ideas: ImportableDiscoveryIdea[] = [];
  for (const row of data) {
    const r = row as {
      id: string;
      project_id?: string | null;
      custom_title?: string | null;
      domain?: string | null;
      estimated_time?: string | null;
      team_size?: string | null;
      idea: DiscoveryIdea | null;
    };
    if (!r.idea || typeof r.idea !== "object") continue;
    ideas.push({
      id: r.id,
      projectId: r.project_id ? String(r.project_id) : null,
      title: r.custom_title?.trim() || r.idea.title || "Untitled Idea",
      domain: r.domain?.trim() || "Open Innovation",
      difficulty: r.idea.difficulty || "Intermediate",
      availableTime: r.estimated_time?.trim() || r.idea.estimatedTime || "2 Weeks",
      teamSize: r.team_size?.trim() || "2 Members",
      concept: r.idea.concept || "",
      problem: r.idea.problem || "",
      solution: r.idea.solution || "",
      targetUsers: Array.isArray(r.idea.targetUsers) ? r.idea.targetUsers : [],
      techStack: Array.isArray(r.idea.techStack) ? r.idea.techStack : [],
      additionalRequirements: "",
    });
  }
  return ideas;
}

export async function loadUserProfileSkillsArray(userId: string): Promise<string[]> {
  const client = await getDbClient();
  if (!client) return [];

  const { data, error } = await client
    .from("user_skills")
    .select("name")
    .eq("user_id", userId)
    .order("name")
    .limit(20);

  if (error || !Array.isArray(data)) return [];
  return (data as { name?: string }[])
    .map((s) => s.name?.trim() ?? "")
    .filter(Boolean);
}

interface RawValidationRow {
  id: string;
  user_id: string;
  project_id?: string | null;
  source_idea_id: string | null;
  source_idea_title?: string | null;
  project_name: string;
  domain: string;
  problem_statement: string;
  proposed_solution: string;
  target_users: string;
  development_time: string;
  judging_criteria: string;
  team_size: string;
  tech_stack: string[] | null;
  team_skills: string[] | null;
  draft_input?: ProjectValidatorInput | null;
  resolved_fixes?: string[] | null;
  report: unknown;
  status: ValidationStatus;
  revision: number;
  created_at: string;
  updated_at: string;
}

function rowToInput(row: RawValidationRow): ProjectValidatorInput {
  return {
    projectId: row.project_id ? String(row.project_id) : null,
    sourceIdeaId: row.source_idea_id,
    sourceIdeaTitle: row.source_idea_title || null,
    projectName: row.project_name,
    domain: row.domain,
    problemStatement: row.problem_statement,
    proposedSolution: row.proposed_solution,
    targetUsers: row.target_users ?? "",
    teamSize: row.team_size,
    developmentTime: row.development_time,
    techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
    teamSkills: Array.isArray(row.team_skills) ? row.team_skills : [],
    judgingCriteria: row.judging_criteria ?? "",
  };
}

function mapRowToSavedRecord(
  row: RawValidationRow,
  revisions: ValidationRevisionEntry[] = []
): SavedValidationRecord | null {
  const input = rowToInput(row);
  const validated = validateValidationReportJson(row.report, input.teamSkills, {
    developmentTime: input.developmentTime,
    judgingCriteria: input.judgingCriteria,
    isFreshAiOutput: false,
    allowBuildPlanRepair: true,
  });
  if (!validated.report) return null;

  return {
    id: row.id,
    projectId: row.project_id ? String(row.project_id) : null,
    sourceIdeaId: row.source_idea_id,
    status: row.status,
    revision: row.revision,
    input,
    draftInput: row.draft_input ?? null,
    resolvedFixes: Array.isArray(row.resolved_fixes) ? row.resolved_fixes : [],
    report: validated.report,
    revisions,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function persistValidationRun(params: {
  userId: string;
  userEmail?: string;
  userName?: string;
  existingValidationId?: string | null;
  input: ProjectValidatorInput;
  report: ProjectValidationReport;
  status: ValidationStatus;
  changesSummary: string[];
}): Promise<{
  id: string | null;
  projectId: string | null;
  revision: number;
  createdAt: string;
  updatedAt: string;
  dbWarning: string | null;
}> {
  const nowIso = new Date().toISOString();
  const client = await getDbClient();
  if (!client) {
    return {
      id: null,
      projectId: null,
      revision: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
      dbWarning: "Supabase client unavailable.",
    };
  }

  let validationId = params.existingValidationId ?? null;
  let nextRevision = 1;
  let createdAt = nowIso;

  const centralRes = await ensureCentralProject({
    userId: params.userId,
    userEmail: params.userEmail,
    userName: params.userName,
    existingProjectId: params.input.projectId,
    savedIdeaId: params.input.sourceIdeaId,
    validationId,
    title: params.input.projectName,
    domain: params.input.domain,
    ideaSummary: params.report.overview.summary || params.input.proposedSolution,
    problemStatement: params.input.problemStatement,
    proposedSolution: params.input.proposedSolution,
    targetUsers: params.input.targetUsers,
    techStack: params.input.techStack,
    status: "Planning",
  });
  const centralProjectId = centralRes.projectId;

  if (validationId) {
    const { data: existing } = await client
      .from("project_validations")
      .select("id, revision, created_at, status")
      .eq("id", validationId)
      .eq("user_id", params.userId)
      .maybeSingle();

    if (existing) {
      const ex = existing as { id: string; revision: number; created_at: string; status: ValidationStatus };
      nextRevision = (ex.revision ?? 1) + 1;
      createdAt = ex.created_at;

      const basePayload = {
        source_idea_id: params.input.sourceIdeaId,
        project_name: params.input.projectName,
        domain: params.input.domain,
        problem_statement: params.input.problemStatement,
        proposed_solution: params.input.proposedSolution,
        target_users: params.input.targetUsers,
        development_time: params.input.developmentTime,
        judging_criteria: params.input.judgingCriteria,
        team_size: params.input.teamSize,
        tech_stack: params.input.techStack,
        team_skills: params.input.teamSkills,
        report: params.report,
        status: ex.status === "saved" ? "saved" : params.status,
        revision: nextRevision,
        updated_at: nowIso,
      };

      const extendedPayload = {
        ...basePayload,
        ...(centralProjectId ? { project_id: centralProjectId } : {}),
        source_idea_title: params.input.sourceIdeaTitle ?? "",
        draft_input: null,
        resolved_fixes: [],
      };

      let { error: upErr } = await client
        .from("project_validations")
        .update(extendedPayload)
        .eq("id", validationId)
        .eq("user_id", params.userId);

      if (upErr && isMissingColumnError(upErr.message)) {
        const retry = await client
          .from("project_validations")
          .update(basePayload)
          .eq("id", validationId)
          .eq("user_id", params.userId);
        upErr = retry.error;
      }

      if (upErr) {
        return {
          id: null,
          projectId: centralProjectId,
          revision: 1,
          createdAt: nowIso,
          updatedAt: nowIso,
          dbWarning: upErr.message,
        };
      }
    } else {
      validationId = null;
    }
  }

  if (!validationId) {
    const baseInsert = {
      user_id: params.userId,
      source_idea_id: params.input.sourceIdeaId,
      project_name: params.input.projectName,
      domain: params.input.domain,
      problem_statement: params.input.problemStatement,
      proposed_solution: params.input.proposedSolution,
      target_users: params.input.targetUsers,
      development_time: params.input.developmentTime,
      judging_criteria: params.input.judgingCriteria,
      team_size: params.input.teamSize,
      tech_stack: params.input.techStack,
      team_skills: params.input.teamSkills,
      report: params.report,
      status: params.status,
      revision: 1,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const extendedInsert = {
      ...baseInsert,
      ...(centralProjectId ? { project_id: centralProjectId } : {}),
      source_idea_title: params.input.sourceIdeaTitle ?? "",
      draft_input: null,
      resolved_fixes: [],
    };

    let res = await client
      .from("project_validations")
      .insert(extendedInsert)
      .select("id, created_at")
      .single();

    if (res.error && isMissingColumnError(res.error.message)) {
      res = await client
        .from("project_validations")
        .insert(baseInsert)
        .select("id, created_at")
        .single();
    }

    if (res.error || !res.data) {
      return {
        id: null,
        projectId: centralProjectId,
        revision: 1,
        createdAt: nowIso,
        updatedAt: nowIso,
        dbWarning: res.error?.message ?? "Failed to store validation report.",
      };
    }

    validationId = (res.data as { id: string; created_at: string }).id;
    createdAt = (res.data as { id: string; created_at: string }).created_at;
  }

  await client.from("project_validation_revisions").insert({
    validation_id: validationId,
    user_id: params.userId,
    revision: nextRevision,
    input_snapshot: { ...params.input, projectId: centralProjectId },
    report: params.report,
    changes_summary: params.changesSummary,
  });

  if (centralProjectId) {
    await ensureCentralProject({
      userId: params.userId,
      existingProjectId: centralProjectId,
      validationId,
      savedIdeaId: params.input.sourceIdeaId,
      title: params.input.projectName,
    });
  }

  if (params.input.sourceIdeaId) {
    await client
      .from("saved_ideas")
      .update({
        validator_id: validationId,
        status: "validated",
        updated_at: nowIso,
        ...(centralProjectId ? { project_id: centralProjectId } : {}),
      })
      .eq("id", params.input.sourceIdeaId)
      .eq("user_id", params.userId);
  }

  return {
    id: validationId,
    projectId: centralProjectId,
    revision: nextRevision,
    createdAt,
    updatedAt: nowIso,
    dbWarning: centralRes.error,
  };
}

export async function loadValidationHistory(
  userId: string
): Promise<{ records: SavedValidationRecord[]; error: string | null; missingTables?: string[] }> {
  const client = await getDbClient();
  if (!client) return { records: [], error: null };

  const { data, error } = await client
    .from("project_validations")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .limit(40);

  if (error) {
    if (isMissingTableError(error.message)) {
      return { records: [], error: null, missingTables: ["project_validations"] };
    }
    return { records: [], error: error.message };
  }
  if (!Array.isArray(data)) return { records: [], error: null };

  const records: SavedValidationRecord[] = [];
  for (const raw of data) {
    const mapped = mapRowToSavedRecord(raw as RawValidationRow);
    if (mapped) records.push(mapped);
  }
  return { records, error: null };
}

export async function loadValidationById(
  userId: string,
  validationId: string
): Promise<{
  record: SavedValidationRecord | null;
  errorType: "not_found" | "invalid_report" | "db_error" | null;
  errorMessage: string | null;
}> {
  const client = await getDbClient();
  if (!client) {
    return { record: null, errorType: "db_error", errorMessage: "Database client unavailable." };
  }

  const { data: row, error } = await client
    .from("project_validations")
    .select("*")
    .eq("id", validationId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return { record: null, errorType: "db_error", errorMessage: error.message };
  }
  if (!row) {
    return { record: null, errorType: "not_found", errorMessage: "Validation report not found." };
  }

  const typedRow = row as RawValidationRow;
  const fallbackInput = rowToInput(typedRow);

  const { data: revRows } = await client
    .from("project_validation_revisions")
    .select("id, revision, input_snapshot, report, changes_summary, created_at")
    .eq("validation_id", validationId)
    .eq("user_id", userId)
    .order("revision", { ascending: false })
    .limit(20);

  const revisions: ValidationRevisionEntry[] = [];
  if (Array.isArray(revRows)) {
    for (const r of revRows) {
      const rr = r as {
        id: string;
        revision: number;
        input_snapshot?: Partial<ProjectValidatorInput> | null;
        report: unknown;
        changes_summary: string[] | null;
        created_at: string;
      };
      const snapInput: ProjectValidatorInput = {
        ...fallbackInput,
        ...(rr.input_snapshot ?? {}),
      };
      const v = validateValidationReportJson(rr.report, snapInput.teamSkills, {
        developmentTime: snapInput.developmentTime,
        judgingCriteria: snapInput.judgingCriteria,
        isFreshAiOutput: false,
        allowBuildPlanRepair: true,
      });
      if (v.report) {
        revisions.push({
          id: rr.id,
          revision: rr.revision,
          inputSnapshot: snapInput,
          report: v.report,
          changesSummary: Array.isArray(rr.changes_summary) ? rr.changes_summary : [],
          createdAt: rr.created_at,
        });
      }
    }
  }

  const record = mapRowToSavedRecord(typedRow, revisions);
  if (!record) {
    return { record: null, errorType: "invalid_report", errorMessage: "Stored report failed validation schema." };
  }
  return { record, errorType: null, errorMessage: null };
}

export async function updateValidationRecord(
  userId: string,
  validationId: string,
  patch: {
    status?: ValidationStatus;
    projectName?: string;
    draftInput?: ProjectValidatorInput | null;
    resolvedFixes?: string[];
  }
): Promise<{ updated: boolean; updatedAt: string; projectName?: string; error: string | null }> {
  const updatedAt = new Date().toISOString();
  const client = await getDbClient();
  if (!client) return { updated: false, updatedAt, error: "Supabase client unavailable." };

  const basePatch: Record<string, unknown> = { updated_at: updatedAt };
  if (patch.status) basePatch.status = patch.status;
  if (patch.projectName?.trim()) basePatch.project_name = patch.projectName.trim().slice(0, 100);

  const extendedPatch: Record<string, unknown> = { ...basePatch };
  if (patch.draftInput !== undefined) extendedPatch.draft_input = patch.draftInput;
  if (patch.resolvedFixes !== undefined) extendedPatch.resolved_fixes = patch.resolvedFixes;

  let res = await client
    .from("project_validations")
    .update(extendedPatch)
    .eq("id", validationId)
    .eq("user_id", userId)
    .select("id, project_name, project_id")
    .maybeSingle();

  if (res.error && isMissingColumnError(res.error.message)) {
    if (Object.keys(basePatch).length <= 1) {
      return { updated: true, updatedAt, error: null };
    }
    res = await client
      .from("project_validations")
      .update(basePatch)
      .eq("id", validationId)
      .eq("user_id", userId)
      .select("id, project_name")
      .maybeSingle();
  }

  if (res.error) return { updated: false, updatedAt, error: res.error.message };
  const row = res.data as { project_name?: string; project_id?: string | null } | null;
  if (patch.projectName?.trim() && row?.project_id) {
    await syncCentralProjectTitle(userId, row.project_id, patch.projectName);
  }
  return { updated: true, updatedAt, projectName: row?.project_name, error: null };
}

export async function deleteValidationRecord(
  userId: string,
  validationId: string
): Promise<{ deleted: boolean; deletedTitle?: string; error: string | null }> {
  const client = await getDbClient();
  if (!client) return { deleted: false, error: "Supabase client unavailable." };

  const { data, error } = await client
    .from("project_validations")
    .delete()
    .eq("id", validationId)
    .eq("user_id", userId)
    .select("id, project_name")
    .maybeSingle();

  if (error) return { deleted: false, error: error.message };
  if (!data) return { deleted: false, error: "Validation report not found." };
  return { deleted: true, deletedTitle: String((data as { project_name?: string }).project_name || "Validation Report"), error: null };
}
