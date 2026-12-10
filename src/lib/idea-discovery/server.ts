import "server-only";
import { ensureUserProfile, getDbClient } from "@/lib/notifications/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";
import type {
  DiscoveryIdea,
  DiscoverySessionPayload,
  IdeaDiscoveryBrief,
  SavedDiscoveryIdeaRecord,
} from "./types";

function mapIdeaFromRow(row: Record<string, unknown>): DiscoveryIdea | null {
  if (row.idea && typeof row.idea === "object") {
    return row.idea as DiscoveryIdea;
  }
  if (typeof row.title === "string" && row.title.trim()) {
    const req = (row.requirements && typeof row.requirements === "object" ? row.requirements : {}) as Record<string, unknown>;
    return {
      title: String(row.title),
      concept: String(row.tagline ?? ""),
      problem: String(row.problem_statement ?? ""),
      solution: String(row.proposed_solution ?? ""),
      targetUsers: String(row.target_users ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      keyFeatures: Array.isArray(row.features) ? row.features.map(String) : [],
      optionalFeatures: Array.isArray(row.future_improvements) ? row.future_improvements.map(String) : [],
      techStack: Array.isArray(row.tech_stack) ? row.tech_stack.map(String) : [],
      difficulty:
        row.difficulty === "Beginner" || row.difficulty === "Advanced"
          ? row.difficulty
          : "Intermediate",
      scope: String(row.estimated_scope ?? ""),
      uniqueValue: String(row.why_useful ?? row.mvp ?? ""),
      technicalChallenges: Array.isArray(row.technical_challenges)
        ? row.technical_challenges.map(String)
        : [],
      relevanceReason: typeof req.themeOrGoal === "string" ? req.themeOrGoal : "",
    };
  }
  return null;
}

export async function persistDiscoveryGeneration(
  user: { id: string; email: string; fullName: string },
  brief: IdeaDiscoveryBrief,
  ideas: DiscoveryIdea[]
): Promise<string | null> {
  const client = getDbClient();
  if (!client) return null;

  await ensureUserProfile(client, user);
  const { data: reqRow, error: reqErr } = await client
    .from("idea_requests")
    .insert({
      user_id: user.id,
      domain: brief.domain,
      problem_statement: brief.problemStatement,
      difficulty: brief.difficulty,
      available_time: brief.availableTime,
      team_size: brief.teamSize,
      preferred_technologies: brief.preferredTechnologies,
      additional_requirements: brief.additionalRequirements,
      idea_count: brief.ideaCount,
    })
    .select("id")
    .single();

  if (reqErr || !reqRow) return null;
  const requestId = String(reqRow.id);

  await client.from("generated_ideas").insert(
    ideas.map((idea) => ({
      request_id: requestId,
      user_id: user.id,
      idea,
    }))
  );

  return requestId;
}

export async function loadDiscoveryRunById(
  userId: string,
  requestId: string
): Promise<DiscoverySessionPayload | null> {
  const client = getDbClient();
  if (!client || !requestId) return null;

  const [reqRes, ideasRes] = await Promise.all([
    client
      .from("idea_requests")
      .select("*")
      .eq("id", requestId)
      .eq("user_id", userId)
      .maybeSingle(),
    client
      .from("generated_ideas")
      .select("*")
      .eq("request_id", requestId)
      .eq("user_id", userId)
      .order("created_at", { ascending: true }),
  ]);

  if (reqRes.error || !reqRes.data || ideasRes.error) return null;
  const reqRow = reqRes.data as Record<string, unknown>;
  const ideas = (Array.isArray(ideasRes.data) ? ideasRes.data : [])
    .map((r) => mapIdeaFromRow(r as Record<string, unknown>))
    .filter((i): i is DiscoveryIdea => i !== null);

  return {
    requestId,
    brief: {
      domain: String(reqRow.domain ?? ""),
      problemStatement: String(reqRow.problem_statement ?? ""),
      difficulty:
        reqRow.difficulty === "Beginner" || reqRow.difficulty === "Advanced"
          ? reqRow.difficulty
          : "Intermediate",
      availableTime: String(reqRow.available_time ?? "24–48 Hours"),
      teamSize: String(reqRow.team_size ?? "3–4 Members"),
      preferredTechnologies: Array.isArray(reqRow.preferred_technologies)
        ? reqRow.preferred_technologies.map(String)
        : ["No Preference"],
      additionalRequirements: String(reqRow.additional_requirements ?? ""),
      ideaCount: reqRow.idea_count === 5 ? 5 : 3,
    },
    ideas,
  };
}

export async function loadSavedDiscoveryIdeas(userId: string): Promise<{
  records: SavedDiscoveryIdeaRecord[];
  missingTables: string[];
}> {
  const client = getDbClient();
  if (!client) return { records: [], missingTables: ["supabase_env_not_configured"] };

  const { data, error } = await client
    .from("saved_ideas")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingSchemaRelation(error.code, error.message)) {
      return { records: [], missingTables: ["saved_ideas"] };
    }
    return { records: [], missingTables: [] };
  }

  const records: SavedDiscoveryIdeaRecord[] = [];
  for (const row of (Array.isArray(data) ? data : []) as Record<string, unknown>[]) {
    const mapped = mapIdeaFromRow(row);
    if (!mapped) continue;
    records.push({
      id: String(row.id),
      requestId: row.request_id ? String(row.request_id) : null,
      idea: mapped,
      createdAt: String(row.created_at),
    });
  }
  return { records, missingTables: [] };
}

export async function loadSavedDiscoveryIdeaById(
  userId: string,
  savedId: string
): Promise<SavedDiscoveryIdeaRecord | null> {
  const client = getDbClient();
  if (!client || !savedId) return null;

  const { data, error } = await client
    .from("saved_ideas")
    .select("*")
    .eq("id", savedId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) return null;
  const row = data as Record<string, unknown>;
  const mapped = mapIdeaFromRow(row);
  if (!mapped) return null;
  return {
    id: String(row.id),
    requestId: row.request_id ? String(row.request_id) : null,
    idea: mapped,
    createdAt: String(row.created_at),
  };
}
