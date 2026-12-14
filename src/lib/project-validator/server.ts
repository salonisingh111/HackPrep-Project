import "server-only";
import { ensureUserProfile, getDbClient } from "@/lib/notifications/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";
import { summarizeRevisionChanges } from "./diff";
import { validateValidationReportJson } from "./schema";
import type {
  ImportableDiscoveryIdea,
  ProjectValidationReport,
  ProjectValidatorInput,
  SavedValidationRecord,
  ValidationRevisionEntry,
  ValidationStatus,
} from "./types";

function mapIdeaFromRow(
  row: Record<string, unknown>,
  sourceLabel: "Saved Idea" | "Recent Discovery",
  reqMeta?: Record<string, unknown>
): ImportableDiscoveryIdea | null {
  const rawIdea =
    row.idea && typeof row.idea === "object"
      ? (row.idea as Record<string, unknown>)
      : row;

  const title = typeof rawIdea.title === "string" ? rawIdea.title.trim() : "";
  if (!title) return null;

  const targetUsersRaw = rawIdea.targetUsers ?? rawIdea.target_users;
  const targetUsers = Array.isArray(targetUsersRaw)
    ? targetUsersRaw.map(String).join(", ")
    : String(targetUsersRaw ?? "");

  const stackRaw = rawIdea.techStack ?? rawIdea.tech_stack;
  const techStack = Array.isArray(stackRaw) ? stackRaw.map(String).filter(Boolean) : [];

  return {
    id: String(row.id),
    sourceLabel,
    projectName: title,
    domain: String(reqMeta?.domain ?? rawIdea.domain ?? ""),
    targetUsers,
    problemStatement: String(rawIdea.problem ?? rawIdea.problem_statement ?? ""),
    proposedSolution: String(rawIdea.solution ?? rawIdea.proposed_solution ?? ""),
    teamSize: String(reqMeta?.team_size ?? ""),
    developmentTime: String(reqMeta?.available_time ?? rawIdea.scope ?? rawIdea.estimated_scope ?? ""),
    techStack,
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function loadImportableDiscoveryIdeas(
  userId: string
): Promise<ImportableDiscoveryIdea[]> {
  const client = getDbClient();
  if (!client) return [];

  const [savedRes, reqRes, genRes] = await Promise.all([
    client.from("saved_ideas").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(20),
    client.from("idea_requests").select("id, domain, available_time, team_size").eq("user_id", userId).order("created_at", { ascending: false }).limit(15),
    client.from("generated_ideas").select("id, request_id, idea, created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(20),
  ]);

  const reqMap = new Map<string, Record<string, unknown>>();
  if (Array.isArray(reqRes.data)) {
    for (const r of reqRes.data as Record<string, unknown>[]) {
      reqMap.set(String(r.id), r);
    }
  }

  const items: ImportableDiscoveryIdea[] = [];
  const seenTitles = new Set<string>();

  for (const row of (Array.isArray(savedRes.data) ? savedRes.data : []) as Record<string, unknown>[]) {
    const mapped = mapIdeaFromRow(row, "Saved Idea", row.request_id ? reqMap.get(String(row.request_id)) : undefined);
    if (!mapped) continue;
    seenTitles.add(mapped.projectName.toLowerCase());
    items.push(mapped);
  }

  for (const row of (Array.isArray(genRes.data) ? genRes.data : []) as Record<string, unknown>[]) {
    const mapped = mapIdeaFromRow(row, "Recent Discovery", row.request_id ? reqMap.get(String(row.request_id)) : undefined);
    if (!mapped || seenTitles.has(mapped.projectName.toLowerCase())) continue;
    seenTitles.add(mapped.projectName.toLowerCase());
    items.push(mapped);
  }

  return items;
}

export async function loadUserProfileSkillsArray(userId: string): Promise<string[]> {
  const client = getDbClient();
  if (!client) return [];
  const { data, error } = await client.from("user_skills").select("skill_name").eq("user_id", userId).order("skill_name").limit(15);
  if (error || !Array.isArray(data)) return [];
  return (data as { skill_name?: string }[]).map((s) => s.skill_name?.trim() ?? "").filter(Boolean);
}

function mapValidationRow(
  row: Record<string, unknown>,
  revisions: ValidationRevisionEntry[]
): SavedValidationRecord {
  const rawTech = Array.isArray(row.tech_stack) ? row.tech_stack.map(String) : [];
  const rawSkills = Array.isArray(row.team_skills) ? row.team_skills.map(String) : [];
  return {
    id: String(row.id),
    sourceIdeaId: row.source_idea_id ? String(row.source_idea_id) : null,
    status: (row.status as ValidationStatus) ?? "validated",
    revision: Number(row.revision ?? 1),
    input: {
      projectName: String(row.project_name ?? ""),
      domain: String(row.domain ?? ""),
      problemStatement: String(row.problem_statement ?? ""),
      proposedSolution: String(row.proposed_solution ?? ""),
      targetUsers: String(row.target_users ?? ""),
      developmentTime: String(row.development_time ?? ""),
      teamSize: String(row.team_size ?? ""),
      judgingCriteria: String(row.judging_criteria ?? ""),
      techStack: rawTech,
      teamSkills: rawSkills,
      sourceIdeaId: row.source_idea_id ? String(row.source_idea_id) : null,
    },
    report: row.report as ProjectValidationReport,
    revisions,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at ?? row.created_at),
  };
}

export async function persistValidationRun(params: {
  user: { id: string; email: string; fullName: string };
  input: ProjectValidatorInput;
  report: ProjectValidationReport;
  existingValidationId?: string | null;
}): Promise<{ record: SavedValidationRecord | null; isPersisted: boolean; missingTables: string[] }> {
  const client = getDbClient();
  if (!client) {
    return { record: null, isPersisted: false, missingTables: ["supabase_env_not_configured"] };
  }

  await ensureUserProfile(client, params.user);
  const { input, report, user, existingValidationId } = params;

  if (existingValidationId) {
    const { data: prevRow } = await client
      .from("project_validations")
      .select("*")
      .eq("id", existingValidationId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (prevRow) {
      const prevReport = prevRow.report as ProjectValidationReport;
      const nextRevision = Number(prevRow.revision ?? 1) + 1;
      const changesSummary = summarizeRevisionChanges(prevReport, report);

      const { data: updated, error: updErr } = await client
        .from("project_validations")
        .update({
          source_idea_id: input.sourceIdeaId,
          project_name: input.projectName,
          domain: input.domain,
          problem_statement: input.problemStatement,
          proposed_solution: input.proposedSolution,
          target_users: input.targetUsers,
          development_time: input.developmentTime,
          judging_criteria: input.judgingCriteria,
          team_size: input.teamSize,
          tech_stack: input.techStack,
          team_skills: input.teamSkills,
          report,
          status: "validated",
          revision: nextRevision,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingValidationId)
        .eq("user_id", user.id)
        .select("*")
        .single();

      if (!updErr && updated) {
        await client.from("project_validation_revisions").insert({
          validation_id: existingValidationId,
          user_id: user.id,
          revision: nextRevision,
          input_snapshot: input,
          report,
          changes_summary: changesSummary,
        });

        const revisions = await loadRevisionsForValidation(client, user.id, existingValidationId);
        return {
          record: mapValidationRow(updated as Record<string, unknown>, revisions),
          isPersisted: true,
          missingTables: [],
        };
      }
    }
  }

  const { data, error } = await client
    .from("project_validations")
    .insert({
      user_id: user.id,
      source_idea_id: input.sourceIdeaId,
      project_name: input.projectName,
      domain: input.domain,
      problem_statement: input.problemStatement,
      proposed_solution: input.proposedSolution,
      target_users: input.targetUsers,
      development_time: input.developmentTime,
      judging_criteria: input.judgingCriteria,
      team_size: input.teamSize,
      tech_stack: input.techStack,
      team_skills: input.teamSkills,
      report,
      status: "validated",
      revision: 1,
    })
    .select("*")
    .single();

  if (error || !data) {
    if (error && isMissingSchemaRelation(error.code, error.message)) {
      return { record: null, isPersisted: false, missingTables: ["project_validations"] };
    }
    return { record: null, isPersisted: false, missingTables: [] };
  }

  const validationId = String((data as Record<string, unknown>).id);
  await client.from("project_validation_revisions").insert({
    validation_id: validationId,
    user_id: user.id,
    revision: 1,
    input_snapshot: input,
    report,
    changes_summary: ["Initial project validation run."],
  });

  const revisions = await loadRevisionsForValidation(client, user.id, validationId);
  return {
    record: mapValidationRow(data as Record<string, unknown>, revisions),
    isPersisted: true,
    missingTables: [],
  };
}

async function loadRevisionsForValidation(
  client: NonNullable<ReturnType<typeof getDbClient>>,
  userId: string,
  validationId: string
): Promise<ValidationRevisionEntry[]> {
  const { data, error } = await client
    .from("project_validation_revisions")
    .select("revision, created_at, changes_summary, report")
    .eq("validation_id", validationId)
    .eq("user_id", userId)
    .order("revision", { ascending: false })
    .limit(10);

  if (error || !Array.isArray(data)) return [];
  return (data as Record<string, unknown>[]).map((r) => ({
    revision: Number(r.revision ?? 1),
    createdAt: String(r.created_at),
    changesSummary: Array.isArray(r.changes_summary) ? r.changes_summary.map(String) : [],
    report: r.report as ProjectValidationReport,
  }));
}

export async function loadValidationHistory(userId: string): Promise<{
  records: SavedValidationRecord[];
  missingTables: string[];
}> {
  const client = getDbClient();
  if (!client) return { records: [], missingTables: ["supabase_env_not_configured"] };

  const { data, error } = await client
    .from("project_validations")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(12);

  if (error) {
    if (isMissingSchemaRelation(error.code, error.message)) {
      return { records: [], missingTables: ["project_validations"] };
    }
    return { records: [], missingTables: [] };
  }

  const rows = (Array.isArray(data) ? data : []) as Record<string, unknown>[];
  const ids = rows.map((r) => String(r.id));
  const revMap = new Map<string, ValidationRevisionEntry[]>();

  if (ids.length > 0) {
    const revRes = await client
      .from("project_validation_revisions")
      .select("validation_id, revision, created_at, changes_summary, report")
      .in("validation_id", ids)
      .eq("user_id", userId)
      .order("revision", { ascending: false });

    if (Array.isArray(revRes.data)) {
      for (const r of revRes.data as Record<string, unknown>[]) {
        const vid = String(r.validation_id);
        const list = revMap.get(vid) ?? [];
        list.push({
          revision: Number(r.revision ?? 1),
          createdAt: String(r.created_at),
          changesSummary: Array.isArray(r.changes_summary) ? r.changes_summary.map(String) : [],
          report: r.report as ProjectValidationReport,
        });
        revMap.set(vid, list);
      }
    }
  }

  return {
    records: rows.map((row) => mapValidationRow(row, revMap.get(String(row.id)) ?? [])),
    missingTables: [],
  };
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function loadValidationById(
  userId: string,
  validationId: string
): Promise<{
  record: SavedValidationRecord | null;
  errorType: "not_found" | "invalid_report" | "db_error" | null;
  errorMessage: string | null;
}> {
  if (!UUID_REGEX.test(validationId)) {
    return { record: null, errorType: "not_found", errorMessage: "Validation report not found." };
  }

  const client = getDbClient();
  if (!client) {
    return { record: null, errorType: "db_error", errorMessage: "Supabase is not configured." };
  }

  const { data, error } = await client
    .from("project_validations")
    .select("*")
    .eq("id", validationId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    if (isMissingSchemaRelation(error.code, error.message)) {
      return {
        record: null,
        errorType: "db_error",
        errorMessage: "Project validations table is missing. Run 0008_project_validator.sql first.",
      };
    }
    return { record: null, errorType: "db_error", errorMessage: "Unable to load validation report." };
  }

  if (!data) {
    return { record: null, errorType: "not_found", errorMessage: "Validation report not found." };
  }

  const row = data as Record<string, unknown>;
  const revisions = await loadRevisionsForValidation(client, userId, validationId);
  const mapped = mapValidationRow(row, revisions);
  const checked = validateValidationReportJson(row.report, mapped.input.teamSkills);
  if (checked.error !== null) {
    return {
      record: null,
      errorType: "invalid_report",
      errorMessage: `Stored report failed validation (${checked.error}).`,
    };
  }

  return {
    record: { ...mapped, report: checked.report },
    errorType: null,
    errorMessage: null,
  };
}

export async function updateValidationStatus(
  userId: string,
  validationId: string,
  status: ValidationStatus
): Promise<{ updated: boolean; error: string | null }> {
  const client = getDbClient();
  if (!client) return { updated: false, error: "Supabase is not configured." };

  const { data, error } = await client
    .from("project_validations")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", validationId)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();

  if (error) {
    if (isMissingSchemaRelation(error.code, error.message)) {
      return { updated: false, error: "Run migration 0008_project_validator.sql first." };
    }
    return { updated: false, error: "Failed to save validation report." };
  }
  if (!data) return { updated: false, error: "Validation record not found." };
  return { updated: true, error: null };
}

export async function deleteValidationRecord(
  userId: string,
  validationId: string
): Promise<{ deleted: boolean; error: string | null }> {
  const client = getDbClient();
  if (!client) return { deleted: false, error: "Supabase is not configured." };

  const { error } = await client
    .from("project_validations")
    .delete()
    .eq("id", validationId)
    .eq("user_id", userId);

  if (error) {
    if (isMissingSchemaRelation(error.code, error.message)) {
      return { deleted: false, error: "Run migration 0008_project_validator.sql first." };
    }
    return { deleted: false, error: "Failed to delete validation record." };
  }
  return { deleted: true, error: null };
}
