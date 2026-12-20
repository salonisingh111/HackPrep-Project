import "server-only";
import { ensureUserProfile, getDbClient } from "@/lib/notifications/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";
import type { IdeaExclusionItem } from "./schema";
import {
  DEFAULT_DISCOVERY_BRIEF,
  type DiscoveryHistoryItem,
  type DiscoveryIdea,
  type DiscoverySessionPayload,
  type IdeaDiscoveryBrief,
  normalizeDiscoveryBrief,
  type SavedDiscoveryIdeaRecord,
} from "./types";

function isMissingColumnError(code: string | undefined, message: string | undefined): boolean {
  const msg = (message ?? "").toLowerCase();
  return code === "42703" || code === "PGRST204" || msg.includes("column") && msg.includes("does not exist");
}

function mapIdeaFromRow(row: Record<string, unknown>, domainHint = ""): DiscoveryIdea | null {
  if (row.idea && typeof row.idea === "object") {
    const raw = row.idea as Record<string, unknown>;
    const title = typeof raw.title === "string" ? raw.title : "";
    if (!title) return null;
    const difficulty =
      raw.difficulty === "Beginner" || raw.difficulty === "Advanced"
        ? raw.difficulty
        : "Intermediate";
    const scope = String(raw.scope ?? "Focused MVP");
    const techStack = Array.isArray(raw.techStack) ? raw.techStack.map(String) : [];

    return {
      title,
      concept: String(raw.concept ?? ""),
      problem: String(raw.problem ?? ""),
      solution: String(raw.solution ?? ""),
      targetUsers: Array.isArray(raw.targetUsers) ? raw.targetUsers.map(String) : [],
      keyFeatures: Array.isArray(raw.keyFeatures) ? raw.keyFeatures.map(String) : [],
      optionalFeatures: Array.isArray(raw.optionalFeatures) ? raw.optionalFeatures.map(String) : [],
      techStack,
      difficulty,
      scope,
      uniqueValue: String(raw.uniqueValue ?? ""),
      estimatedTime: String(raw.estimatedTime ?? scope),
      requiredSkills: Array.isArray(raw.requiredSkills) ? raw.requiredSkills.map(String) : techStack,
      feasibilitySummary: String(
        raw.feasibilitySummary ?? raw.relevanceReason ?? "Scoped to fit your brief constraints."
      ),
      mvpRecommendation: String(raw.mvpRecommendation ?? raw.solution ?? ""),
      technicalChallenges: Array.isArray(raw.technicalChallenges)
        ? raw.technicalChallenges.map(String)
        : [],
      relevanceReason: String(raw.relevanceReason ?? ""),
      domain: typeof raw.domain === "string" && raw.domain ? raw.domain : domainHint || undefined,
      generatedIdeaId:
        row.generated_idea_id
          ? String(row.generated_idea_id)
          : row.request_id && row.id
            ? String(row.id)
            : typeof raw.generatedIdeaId === "string"
              ? raw.generatedIdeaId
              : undefined,
    };
  }

  if (typeof row.title === "string" && row.title.trim()) {
    const req = (row.requirements && typeof row.requirements === "object"
      ? row.requirements
      : {}) as Record<string, unknown>;
    const techStack = Array.isArray(row.tech_stack) ? row.tech_stack.map(String) : [];
    const scope = String(row.estimated_scope ?? "");
    return {
      title: String(row.title),
      concept: String(row.tagline ?? row.description ?? ""),
      problem: String(row.problem_statement ?? ""),
      solution: String(row.proposed_solution ?? ""),
      targetUsers: String(row.target_users ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      keyFeatures: Array.isArray(row.features) ? row.features.map(String) : [],
      optionalFeatures: Array.isArray(row.future_improvements) ? row.future_improvements.map(String) : [],
      techStack,
      difficulty:
        row.difficulty === "Beginner" || row.difficulty === "Advanced"
          ? row.difficulty
          : "Intermediate",
      scope,
      uniqueValue: String(row.why_useful ?? ""),
      estimatedTime: scope || "Sprint MVP",
      requiredSkills: Array.isArray(row.required_skills) ? row.required_skills.map(String) : techStack,
      feasibilitySummary: String(row.why_useful ?? "Built to match your configured hackathon scope."),
      mvpRecommendation: String(row.mvp ?? row.proposed_solution ?? ""),
      technicalChallenges: Array.isArray(row.technical_challenges)
        ? row.technical_challenges.map(String)
        : [],
      relevanceReason: typeof req.relevanceReason === "string" ? req.relevanceReason : "",
      domain: typeof row.domain === "string" ? row.domain : domainHint || undefined,
    };
  }
  return null;
}

function mapBriefFromRequestRow(reqRow: Record<string, unknown>): IdeaDiscoveryBrief {
  const rawDomain = String(reqRow.domain ?? "");
  const customDomain = String(reqRow.custom_domain ?? "");
  const rawTime = String(reqRow.available_time ?? "24–48 Hours");
  const customTime = String(reqRow.custom_time ?? "");

  return normalizeDiscoveryBrief({
    domain: rawDomain,
    customDomain,
    problemStatement: String(reqRow.problem_statement ?? ""),
    projectPurpose: String(reqRow.project_purpose ?? "Hackathon") as IdeaDiscoveryBrief["projectPurpose"],
    difficulty: String(reqRow.difficulty ?? "Intermediate") as IdeaDiscoveryBrief["difficulty"],
    availableTime: rawTime,
    customTime,
    teamSize: String(reqRow.team_size ?? "3–4 Members"),
    teamSkills: Array.isArray(reqRow.team_skills) ? reqRow.team_skills.map(String) : [],
    preferredTechnologies: Array.isArray(reqRow.preferred_technologies)
      ? reqRow.preferred_technologies.map(String)
      : ["No Preference"],
    additionalRequirements: String(reqRow.additional_requirements ?? ""),
    ideaCount: reqRow.idea_count === 5 ? 5 : 3,
  });
}

export async function loadDiscoverySkillSuggestions(userId: string): Promise<{
  personalSkills: string[];
  teamSkillsByMember: { memberName: string; skills: string[] }[];
}> {
  const client = getDbClient();
  if (!client) return { personalSkills: [], teamSkillsByMember: [] };

  const [personalRes, memberRowsRes] = await Promise.all([
    client.from("user_skills").select("name").eq("user_id", userId).order("created_at", { ascending: true }),
    client.from("team_members").select("team_id").eq("user_id", userId),
  ]);

  const personalSkills = Array.from(
    new Set(
      (Array.isArray(personalRes.data) ? personalRes.data : [])
        .map((r) => String((r as { name?: string }).name ?? "").trim())
        .filter(Boolean)
    )
  );

  const teamIds = (Array.isArray(memberRowsRes.data) ? memberRowsRes.data : [])
    .map((m) => String((m as { team_id?: string }).team_id ?? ""))
    .filter(Boolean);

  if (teamIds.length === 0) {
    return { personalSkills, teamSkillsByMember: [] };
  }

  const { data: peerRows } = await client
    .from("team_members")
    .select("user_id")
    .in("team_id", teamIds)
    .neq("user_id", userId)
    .limit(20);

  const peerIds = Array.from(
    new Set(
      (Array.isArray(peerRows) ? peerRows : [])
        .map((p) => String((p as { user_id?: string }).user_id ?? ""))
        .filter(Boolean)
    )
  );

  if (peerIds.length === 0) {
    return { personalSkills, teamSkillsByMember: [] };
  }

  const [peerProfilesRes, peerSkillsRes] = await Promise.all([
    client
      .from("user_profiles")
      .select("user_id, full_name, is_public, show_skills")
      .in("user_id", peerIds),
    client.from("user_skills").select("user_id, name").in("user_id", peerIds),
  ]);

  const visiblePeers = new Map<string, string>();
  for (const row of (Array.isArray(peerProfilesRes.data) ? peerProfilesRes.data : []) as Record<
    string,
    unknown
  >[]) {
    const canViewSkills = row.is_public !== false && row.show_skills !== false;
    if (canViewSkills) {
      visiblePeers.set(String(row.user_id), String(row.full_name ?? "Teammate") || "Teammate");
    }
  }

  const skillsMap = new Map<string, string[]>();
  for (const row of (Array.isArray(peerSkillsRes.data) ? peerSkillsRes.data : []) as Record<
    string,
    unknown
  >[]) {
    const uid = String(row.user_id ?? "");
    const skillName = String(row.name ?? "").trim();
    if (!visiblePeers.has(uid) || !skillName) continue;
    const list = skillsMap.get(uid) ?? [];
    if (!list.includes(skillName)) list.push(skillName);
    skillsMap.set(uid, list);
  }

  const teamSkillsByMember = Array.from(skillsMap.entries()).map(([uid, skills]) => ({
    memberName: visiblePeers.get(uid) ?? "Teammate",
    skills,
  }));

  return { personalSkills, teamSkillsByMember };
}

export async function loadDiscoveryDraft(userId: string): Promise<{
  step: 1 | 2 | 3;
  brief: IdeaDiscoveryBrief | null;
  updatedAt: string | null;
  missingTable: boolean;
}> {
  const client = getDbClient();
  if (!client) return { step: 1, brief: null, updatedAt: null, missingTable: false };

  const { data, error } = await client
    .from("idea_discovery_drafts")
    .select("current_step, brief, updated_at")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return {
      step: 1,
      brief: null,
      updatedAt: null,
      missingTable: isMissingSchemaRelation(error.code, error.message),
    };
  }

  if (!data) return { step: 1, brief: null, updatedAt: null, missingTable: false };
  const row = data as Record<string, unknown>;
  const rawStep = Number(row.current_step);
  const step: 1 | 2 | 3 = rawStep === 2 || rawStep === 3 ? rawStep : 1;
  const rawBrief =
    row.brief && typeof row.brief === "object"
      ? (row.brief as Partial<IdeaDiscoveryBrief>)
      : null;

  return {
    step,
    brief: rawBrief ? normalizeDiscoveryBrief(rawBrief, DEFAULT_DISCOVERY_BRIEF) : null,
    updatedAt: row.updated_at ? String(row.updated_at) : null,
    missingTable: false,
  };
}

export async function saveDiscoveryDraft(
  user: { id: string; email: string; fullName: string },
  step: 1 | 2 | 3,
  brief: IdeaDiscoveryBrief
): Promise<{ saved: boolean; updatedAt: string | null; error?: string }> {
  const client = getDbClient();
  if (!client) return { saved: false, updatedAt: null, error: "Supabase is not configured." };

  const ensured = await ensureUserProfile(client, user);
  if (!ensured) {
    return {
      saved: false,
      updatedAt: null,
      error: "Database table user_profiles is missing or inaccessible. Run supabase/FULL_SETUP_SQL_EDITOR.sql in Supabase SQL Editor.",
    };
  }
  const normalized = normalizeDiscoveryBrief(brief);
  const effectiveDomain = normalized.domain === "Other" ? normalized.customDomain.trim() : normalized.domain;
  const effectiveTime = normalized.availableTime === "Custom" ? normalized.customTime.trim() : normalized.availableTime;
  const updatedAt = new Date().toISOString();

  let { error } = await client.from("idea_discovery_drafts").upsert(
    {
      user_id: user.id,
      current_step: step,
      brief: normalized,
      selected_domain: effectiveDomain,
      problem_context: normalized.problemStatement,
      difficulty: normalized.difficulty,
      available_time: effectiveTime,
      team_size: normalized.teamSize,
      selected_technologies: normalized.preferredTechnologies,
      additional_requirements: normalized.additionalRequirements,
      idea_count: normalized.ideaCount,
      updated_at: updatedAt,
    },
    { onConflict: "user_id" }
  );

  if (error && isMissingColumnError(error.code, error.message)) {
    const fallback = await client.from("idea_discovery_drafts").upsert(
      { user_id: user.id, current_step: step, brief: normalized, updated_at: updatedAt },
      { onConflict: "user_id" }
    );
    error = fallback.error;
  }

  if (error) {
    if (isMissingSchemaRelation(error.code, error.message)) {
      return {
        saved: false,
        updatedAt: null,
        error: "Database table idea_discovery_drafts is missing. Complete Supabase database setup.",
      };
    }
    return { saved: false, updatedAt: null, error: error.message || "Failed to save draft." };
  }
  return { saved: true, updatedAt };
}

export async function deleteDiscoveryDraft(userId: string): Promise<{ deleted: boolean; error?: string }> {
  const client = getDbClient();
  if (!client) return { deleted: false, error: "Supabase is not configured." };
  const { error } = await client.from("idea_discovery_drafts").delete().eq("user_id", userId);
  if (error) {
    if (isMissingSchemaRelation(error.code, error.message)) {
      return { deleted: false, error: "Database table idea_discovery_drafts is missing." };
    }
    return { deleted: false, error: error.message };
  }
  return { deleted: true };
}

export async function deleteDiscoveryHistoryRun(
  userId: string,
  requestId: string
): Promise<{ deleted: boolean; notFound?: boolean; error?: string }> {
  const client = getDbClient();
  if (!client) return { deleted: false, error: "Supabase is not configured." };
  const { data, error } = await client
    .from("idea_requests")
    .delete()
    .eq("id", requestId)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();
  if (error) {
    if (isMissingSchemaRelation(error.code, error.message)) {
      return { deleted: false, error: "Database table idea_requests is missing." };
    }
    return { deleted: false, error: error.message };
  }
  if (!data) return { deleted: false, notFound: true, error: "History entry not found." };
  return { deleted: true };
}

export async function loadRecentIdeaExclusions(
  userId: string,
  limit = 15
): Promise<IdeaExclusionItem[]> {
  const client = getDbClient();
  if (!client) return [];

  const { data, error } = await client
    .from("generated_ideas")
    .select("idea")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !Array.isArray(data)) return [];
  const items: IdeaExclusionItem[] = [];
  for (const row of data as Record<string, unknown>[]) {
    if (row.idea && typeof row.idea === "object") {
      const idea = row.idea as Record<string, unknown>;
      const title = String(idea.title ?? "").trim();
      const concept = String(idea.concept ?? "").trim();
      if (title) items.push({ title, concept });
    }
  }
  return items;
}

export async function persistDiscoveryGeneration(
  user: { id: string; email: string; fullName: string },
  brief: IdeaDiscoveryBrief,
  ideas: DiscoveryIdea[]
): Promise<{
  requestId: string | null;
  ideas: DiscoveryIdea[];
  warning: string | null;
}> {
  const client = getDbClient();
  if (!client) {
    return { requestId: null, ideas, warning: "Supabase client is not configured." };
  }

  const ensured = await ensureUserProfile(client, user);
  if (!ensured) {
    return {
      requestId: null,
      ideas,
      warning: "Database table user_profiles is missing or inaccessible. Run supabase/FULL_SETUP_SQL_EDITOR.sql in Supabase SQL Editor.",
    };
  }
  const fullPayload = {
    user_id: user.id,
    domain: brief.domain === "Other" ? brief.customDomain.trim() || "Other" : brief.domain,
    custom_domain: brief.customDomain,
    problem_statement: brief.problemStatement,
    project_purpose: brief.projectPurpose,
    difficulty: brief.difficulty,
    available_time: brief.availableTime === "Custom" ? brief.customTime.trim() || "Custom" : brief.availableTime,
    custom_time: brief.customTime,
    team_size: brief.teamSize,
    team_skills: brief.teamSkills,
    preferred_technologies: brief.preferredTechnologies,
    additional_requirements: brief.additionalRequirements,
    idea_count: brief.ideaCount,
    status: "completed",
  };

  let { data: reqRow, error: reqErr } = await client
    .from("idea_requests")
    .insert(fullPayload)
    .select("id")
    .single();

  if (reqErr && isMissingColumnError(reqErr.code, reqErr.message)) {
    const fallbackRes = await client
      .from("idea_requests")
      .insert({
        user_id: user.id,
        domain: fullPayload.domain,
        problem_statement: fullPayload.problem_statement,
        difficulty: fullPayload.difficulty,
        available_time: fullPayload.available_time,
        team_size: fullPayload.team_size,
        preferred_technologies: fullPayload.preferred_technologies,
        additional_requirements: fullPayload.additional_requirements,
        idea_count: fullPayload.idea_count,
      })
      .select("id")
      .single();
    reqRow = fallbackRes.data;
    reqErr = fallbackRes.error;
  }

  if (reqErr || !reqRow) {
    const warning =
      reqErr && isMissingSchemaRelation(reqErr.code, reqErr.message)
        ? "Supabase tables are not created yet. Run supabase/FULL_SETUP_SQL_EDITOR.sql in Supabase SQL Editor to enable saving and history."
        : `Could not persist generation session: ${reqErr?.message ?? "database error"}`;
    return { requestId: null, ideas, warning };
  }
  const requestId = String(reqRow.id);

  const { data: insertedRows, error: genErr } = await client
    .from("generated_ideas")
    .insert(
      ideas.map((idea) => ({
        request_id: requestId,
        user_id: user.id,
        idea: { ...idea, domain: fullPayload.domain },
      }))
    )
    .select("id");

  if (genErr) {
    return {
      requestId,
      ideas,
      warning: `Session recorded, but generated ideas insert failed: ${genErr.message}`,
    };
  }

  const enrichedIdeas = ideas.map((idea, idx) => ({
    ...idea,
    domain: fullPayload.domain,
    generatedIdeaId: insertedRows?.[idx]?.id ? String(insertedRows[idx].id) : undefined,
  }));

  return { requestId, ideas: enrichedIdeas, warning: null };
}

export async function persistSingleIdeaChange(params: {
  userId: string;
  requestId: string | null;
  mode: "more_like_this" | "replace";
  previousTitle: string;
  newIdea: DiscoveryIdea;
}): Promise<{ generatedIdeaId?: string; warning: string | null }> {
  const client = getDbClient();
  if (!client || !params.requestId) return { warning: null };

  if (params.mode === "more_like_this") {
    const { data, error } = await client
      .from("generated_ideas")
      .insert({
        request_id: params.requestId,
        user_id: params.userId,
        idea: params.newIdea,
      })
      .select("id")
      .single();
    if (error) return { warning: `Could not save new idea to session: ${error.message}` };
    return { generatedIdeaId: data?.id ? String(data.id) : undefined, warning: null };
  }

  const { data: rows } = await client
    .from("generated_ideas")
    .select("id, idea")
    .eq("request_id", params.requestId)
    .eq("user_id", params.userId);

  const match = (Array.isArray(rows) ? rows : []).find((r) => {
    const idea = (r as { idea?: { title?: string } }).idea;
    return idea?.title?.toLowerCase() === params.previousTitle.toLowerCase();
  }) as { id?: string } | undefined;

  if (match?.id) {
    const { error } = await client
      .from("generated_ideas")
      .update({ idea: params.newIdea })
      .eq("id", match.id)
      .eq("user_id", params.userId);
    if (error) return { warning: `Could not update replaced idea in session: ${error.message}` };
    return { generatedIdeaId: match.id, warning: null };
  }

  const { data, error } = await client
    .from("generated_ideas")
    .insert({
      request_id: params.requestId,
      user_id: params.userId,
      idea: params.newIdea,
    })
    .select("id")
    .single();
  if (error) return { warning: `Could not persist replacement idea: ${error.message}` };
  return { generatedIdeaId: data?.id ? String(data.id) : undefined, warning: null };
}

export async function loadValidatorLinksByIdeaTitle(
  userId: string
): Promise<Record<string, string>> {
  const client = getDbClient();
  if (!client) return {};

  const { data, error } = await client
    .from("project_validations")
    .select("id, project_name, source_idea_id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !Array.isArray(data)) return {};
  const map: Record<string, string> = {};
  for (const row of data as { id?: string; project_name?: string; source_idea_id?: string | null }[]) {
    if (row.id && row.project_name) {
      const key = row.project_name.trim().toLowerCase();
      if (!map[key]) map[key] = String(row.id);
    }
    if (row.id && row.source_idea_id) {
      map[`id:${row.source_idea_id}`] = String(row.id);
    }
  }
  return map;
}

export async function loadDiscoveryRunById(
  userId: string,
  requestId: string
): Promise<DiscoverySessionPayload | null> {
  const client = getDbClient();
  if (!client || !requestId) return null;

  const [reqRes, ideasRes, validatorLinks] = await Promise.all([
    client.from("idea_requests").select("*").eq("id", requestId).eq("user_id", userId).maybeSingle(),
    client
      .from("generated_ideas")
      .select("*")
      .eq("request_id", requestId)
      .eq("user_id", userId)
      .order("created_at", { ascending: true }),
    loadValidatorLinksByIdeaTitle(userId),
  ]);

  if (reqRes.error || !reqRes.data || ideasRes.error) return null;
  const reqRow = reqRes.data as Record<string, unknown>;
  const brief = mapBriefFromRequestRow(reqRow);
  const ideas = (Array.isArray(ideasRes.data) ? ideasRes.data : [])
    .map((r) => mapIdeaFromRow(r as Record<string, unknown>, brief.domain))
    .filter((i): i is DiscoveryIdea => i !== null);

  return {
    requestId,
    brief,
    ideas,
    validatorLinks,
  };
}

export async function loadDiscoveryHistory(
  userId: string,
  limit = 10
): Promise<DiscoveryHistoryItem[]> {
  const client = getDbClient();
  if (!client) return [];

  let { data: reqRows, error: reqErr } = await client
    .from("idea_requests")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "completed")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (reqErr && isMissingColumnError(reqErr.code, reqErr.message)) {
    const fallback = await client
      .from("idea_requests")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);
    reqRows = fallback.data;
    reqErr = fallback.error;
  }

  if (reqErr || !Array.isArray(reqRows) || reqRows.length === 0) return [];
  const reqIds = reqRows.map((r) => String((r as { id: string }).id));

  const { data: ideaRows } = await client
    .from("generated_ideas")
    .select("request_id, idea")
    .eq("user_id", userId)
    .in("request_id", reqIds);

  const titlesByReq = new Map<string, string[]>();
  for (const row of (Array.isArray(ideaRows) ? ideaRows : []) as Record<string, unknown>[]) {
    const rid = String(row.request_id ?? "");
    const title =
      row.idea && typeof row.idea === "object"
        ? String((row.idea as { title?: string }).title ?? "").trim()
        : "";
    if (!rid || !title) continue;
    const list = titlesByReq.get(rid) ?? [];
    list.push(title);
    titlesByReq.set(rid, list);
  }

  return (reqRows as Record<string, unknown>[]).map((req) => {
    const requestId = String(req.id);
    const ideaTitles = titlesByReq.get(requestId) ?? [];
    return {
      requestId,
      createdAt: String(req.created_at),
      brief: mapBriefFromRequestRow(req),
      ideaCount: ideaTitles.length || (req.idea_count === 5 ? 5 : 3),
      ideaTitles,
    };
  });
}

export async function checkIdeaDiscoveryDatabase(): Promise<{
  isConfigured: boolean;
  missingTables: string[];
  databaseError: string | null;
}> {
  const client = getDbClient();
  if (!client) {
    return {
      isConfigured: false,
      missingTables: ["supabase_env_not_configured"],
      databaseError: "Supabase environment variables are missing on the server.",
    };
  }

  const requiredTables = [
    "user_profiles",
    "projects",
    "idea_requests",
    "generated_ideas",
    "saved_ideas",
    "idea_discovery_drafts",
  ] as const;

  const checks = await Promise.all(
    requiredTables.map(async (table) => {
      const { error } = await client.from(table).select("*").limit(1);
      return { table, error };
    })
  );

  const missingTables: string[] = [];
  let permissionError: string | null = null;

  for (const { table, error } of checks) {
    if (!error) continue;
    if (isMissingSchemaRelation(error.code, error.message)) {
      missingTables.push(table);
    } else if (!permissionError) {
      permissionError = `${table}: ${error.message}`;
    }
  }

  return {
    isConfigured: true,
    missingTables,
    databaseError: permissionError,
  };
}

export async function loadSavedDiscoveryIdeas(userId: string): Promise<{
  records: SavedDiscoveryIdeaRecord[];
  missingTables: string[];
  error?: string;
}> {
  const client = getDbClient();
  if (!client) return { records: [], missingTables: ["supabase_env_not_configured"] };

  const [savedRes, validatorLinks] = await Promise.all([
    client.from("saved_ideas").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    loadValidatorLinksByIdeaTitle(userId),
  ]);

  if (savedRes.error) {
    if (isMissingSchemaRelation(savedRes.error.code, savedRes.error.message)) {
      return { records: [], missingTables: ["saved_ideas"] };
    }
    return { records: [], missingTables: [], error: savedRes.error.message };
  }

  const records: SavedDiscoveryIdeaRecord[] = [];
  for (const row of (Array.isArray(savedRes.data) ? savedRes.data : []) as Record<string, unknown>[]) {
    const mapped = mapIdeaFromRow(row, typeof row.domain === "string" ? row.domain : "");
    if (!mapped) continue;
    const id = String(row.id);
    const titleKey = mapped.title.trim().toLowerCase();
    const validatorId =
      typeof row.validator_id === "string" && row.validator_id
        ? row.validator_id
        : validatorLinks[`id:${id}`] ?? validatorLinks[titleKey] ?? null;

    const status =
      row.status === "validated" || row.status === "archived"
        ? row.status
        : validatorId
          ? "validated"
          : "saved";

    records.push({
      id,
      projectId: row.project_id ? String(row.project_id) : null,
      requestId: row.request_id ? String(row.request_id) : null,
      generatedIdeaId: row.generated_idea_id ? String(row.generated_idea_id) : null,
      customTitle: typeof row.custom_title === "string" && row.custom_title.trim() ? row.custom_title.trim() : null,
      domain: String(row.domain ?? mapped.domain ?? ""),
      validatorId,
      status,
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
  const mapped = mapIdeaFromRow(row, typeof row.domain === "string" ? row.domain : "");
  if (!mapped) return null;
  return {
    id: String(row.id),
    projectId: row.project_id ? String(row.project_id) : null,
    requestId: row.request_id ? String(row.request_id) : null,
    generatedIdeaId: row.generated_idea_id ? String(row.generated_idea_id) : null,
    customTitle: typeof row.custom_title === "string" && row.custom_title.trim() ? row.custom_title.trim() : null,
    domain: String(row.domain ?? mapped.domain ?? ""),
    validatorId: row.validator_id ? String(row.validator_id) : null,
    status: row.status === "validated" || row.status === "archived" ? row.status : "saved",
    idea: mapped,
    createdAt: String(row.created_at),
  };
}
