import "server-only";
import { ensureUserProfile, getDbClient } from "@/lib/notifications/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";
import type {
  ImportableDiscoveryIdea,
  ProjectValidationReport,
  ProjectValidatorInput,
  SavedValidationRecord,
} from "./types";

function mapSavedOrGeneratedToImportable(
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
  const preferredStack = Array.isArray(stackRaw)
    ? stackRaw.map(String).join(", ")
    : "";

  const problemStatement = String(rawIdea.problem ?? rawIdea.problem_statement ?? "");
  const proposedSolution = String(rawIdea.solution ?? rawIdea.proposed_solution ?? "");
  const domain = String(reqMeta?.domain ?? rawIdea.domain ?? "");
  const teamSize = String(reqMeta?.team_size ?? "");
  const developmentTime = String(reqMeta?.available_time ?? rawIdea.scope ?? rawIdea.estimated_scope ?? "");

  return {
    id: String(row.id),
    sourceLabel,
    projectName: title,
    projectDomain: domain,
    targetUsers,
    problemStatement,
    proposedSolution,
    teamSize,
    developmentTime,
    preferredStack,
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function loadImportableDiscoveryIdeas(
  userId: string
): Promise<ImportableDiscoveryIdea[]> {
  const client = getDbClient();
  if (!client) return [];

  const [savedRes, reqRes, genRes] = await Promise.all([
    client
      .from("saved_ideas")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20),
    client
      .from("idea_requests")
      .select("id, domain, available_time, team_size")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(15),
    client
      .from("generated_ideas")
      .select("id, request_id, idea, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const reqMap = new Map<string, Record<string, unknown>>();
  if (Array.isArray(reqRes.data)) {
    for (const r of reqRes.data as Record<string, unknown>[]) {
      reqMap.set(String(r.id), r);
    }
  }

  const items: ImportableDiscoveryIdea[] = [];
  const seenTitles = new Set<string>();

  if (Array.isArray(savedRes.data)) {
    for (const row of savedRes.data as Record<string, unknown>[]) {
      const reqMeta = row.request_id ? reqMap.get(String(row.request_id)) : undefined;
      const mapped = mapSavedOrGeneratedToImportable(row, "Saved Idea", reqMeta);
      if (!mapped) continue;
      seenTitles.add(mapped.projectName.toLowerCase());
      items.push(mapped);
    }
  }

  if (Array.isArray(genRes.data)) {
    for (const row of genRes.data as Record<string, unknown>[]) {
      const reqMeta = row.request_id ? reqMap.get(String(row.request_id)) : undefined;
      const mapped = mapSavedOrGeneratedToImportable(row, "Recent Discovery", reqMeta);
      if (!mapped || seenTitles.has(mapped.projectName.toLowerCase())) continue;
      seenTitles.add(mapped.projectName.toLowerCase());
      items.push(mapped);
    }
  }

  return items;
}

export async function loadUserProfileSkillsText(userId: string): Promise<string> {
  const client = getDbClient();
  if (!client) return "";

  const { data, error } = await client
    .from("user_skills")
    .select("skill_name, skill_level")
    .eq("user_id", userId)
    .order("skill_name", { ascending: true })
    .limit(15);

  if (error || !Array.isArray(data) || data.length === 0) return "";
  return (data as { skill_name?: string; skill_level?: string }[])
    .filter((s) => typeof s.skill_name === "string" && s.skill_name.trim())
    .map((s) => (s.skill_level ? `${s.skill_name} (${s.skill_level})` : String(s.skill_name)))
    .join(", ");
}

export async function persistValidationRun(
  user: { id: string; email: string; fullName: string },
  input: ProjectValidatorInput,
  report: ProjectValidationReport
): Promise<{ record: SavedValidationRecord | null; isPersisted: boolean; missingTables: string[] }> {
  const client = getDbClient();
  if (!client) {
    return { record: null, isPersisted: false, missingTables: ["supabase_env_not_configured"] };
  }

  await ensureUserProfile(client, user);
  const { data, error } = await client
    .from("project_validations")
    .insert({
      user_id: user.id,
      source_idea_id: input.sourceIdeaId,
      project_name: input.projectName,
      project_domain: input.projectDomain,
      input,
      report,
    })
    .select("*")
    .single();

  if (error || !data) {
    if (error && isMissingSchemaRelation(error.code, error.message)) {
      return { record: null, isPersisted: false, missingTables: ["project_validations"] };
    }
    return { record: null, isPersisted: false, missingTables: [] };
  }

  const row = data as Record<string, unknown>;
  return {
    record: {
      id: String(row.id),
      sourceIdeaId: row.source_idea_id ? String(row.source_idea_id) : null,
      projectName: String(row.project_name),
      projectDomain: String(row.project_domain),
      input: row.input as ProjectValidatorInput,
      report: row.report as ProjectValidationReport,
      createdAt: String(row.created_at),
    },
    isPersisted: true,
    missingTables: [],
  };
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

  const records: SavedValidationRecord[] = (Array.isArray(data) ? data : []).map((raw) => {
    const row = raw as Record<string, unknown>;
    return {
      id: String(row.id),
      sourceIdeaId: row.source_idea_id ? String(row.source_idea_id) : null,
      projectName: String(row.project_name ?? ""),
      projectDomain: String(row.project_domain ?? ""),
      input: row.input as ProjectValidatorInput,
      report: row.report as ProjectValidationReport,
      createdAt: String(row.created_at),
    };
  });

  return { records, missingTables: [] };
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
