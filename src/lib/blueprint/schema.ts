import { parseDevelopmentTime } from "@/lib/project-validator/time-scale";
import type {
  ApiServiceItem,
  ArchitectureEdge,
  ArchitectureNode,
  BlueprintProjectContext,
  BlueprintSections,
  DatabaseField,
  DatabaseRelationship,
  DatabaseTable,
  ProjectTreeEntry,
  RoadmapPhaseItem,
  StackGroupKey,
  StackRecommendationItem,
  TeamMemberPlan,
  VerifiedField,
} from "./types";

function str(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().replace(/\s+/g, " ").slice(0, maxLen);
}

function strArr(val: unknown, maxItems = 14, maxLen = 140): string[] {
  if (!Array.isArray(val)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of val) {
    const clean = str(item, maxLen);
    if (clean && !seen.has(clean.toLowerCase())) {
      seen.add(clean.toLowerCase());
      out.push(clean);
    }
    if (out.length >= maxItems) break;
  }
  return out;
}

export function parseTeamCount(teamSize: string): number {
  const lower = teamSize.toLowerCase();
  if (lower.includes("solo") || lower.startsWith("1")) return 1;
  const nums = lower.match(/\d+/g);
  if (!nums || nums.length === 0) return 2;
  return Math.max(1, Math.min(8, Number(nums[nums.length - 1]) || 2));
}

export function validateBlueprintContext(
  raw: unknown
): { context: BlueprintProjectContext; error: null } | { context: null; error: string } {
  if (!raw || typeof raw !== "object") {
    return { context: null, error: "Invalid project context payload." };
  }
  const obj = raw as Record<string, unknown>;
  const projectName = str(obj.projectName, 120);
  const domain = str(obj.domain, 80);
  const problemStatement = str(obj.problemStatement, 2000);
  const proposedSolution = str(obj.proposedSolution, 2000);
  const developmentTime = str(obj.developmentTime, 80);
  const teamSize = str(obj.teamSize, 60);

  if (projectName.length < 2) return { context: null, error: "Project name is required (min 2 chars)." };
  if (domain.length < 2) return { context: null, error: "Project domain is required." };
  if (problemStatement.length < 10) return { context: null, error: "Problem statement must be at least 10 characters." };
  if (proposedSolution.length < 10) return { context: null, error: "Proposed solution must be at least 10 characters." };
  if (!developmentTime) return { context: null, error: "Development time is required." };
  if (!teamSize) return { context: null, error: "Team size is required." };

  const uuidRe = /^[0-9a-f-]{36}$/i;
  const projectId =
    typeof obj.projectId === "string" && uuidRe.test(obj.projectId.trim())
      ? obj.projectId.trim()
      : null;
  const sourceValidationId =
    typeof obj.sourceValidationId === "string" && uuidRe.test(obj.sourceValidationId.trim())
      ? obj.sourceValidationId.trim()
      : null;
  const sourceIdeaId =
    typeof obj.sourceIdeaId === "string" && uuidRe.test(obj.sourceIdeaId.trim())
      ? obj.sourceIdeaId.trim()
      : null;

  return {
    context: {
      projectId,
      sourceValidationId,
      sourceValidationRevision:
        typeof obj.sourceValidationRevision === "number" ? obj.sourceValidationRevision : null,
      sourceIdeaId,
      projectName,
      domain,
      problemStatement,
      proposedSolution,
      targetUsers: str(obj.targetUsers, 220),
      mainFeatures: strArr(obj.mainFeatures, 12, 160),
      difficulty: str(obj.difficulty, 40) || "Intermediate",
      developmentTime,
      teamSize,
      preferredTechnologies: strArr(obj.preferredTechnologies, 14, 50),
      teamSkills: strArr(obj.teamSkills, 20, 50),
      mvpScope: str(obj.mvpScope, 600),
      feasibilityNotes: strArr(obj.feasibilityNotes, 8, 200),
      risks: strArr(obj.risks, 8, 180),
      userSuppliedApiLinks: strArr(obj.userSuppliedApiLinks, 10, 300),
    },
    error: null,
  };
}

const VALID_STACK_GROUPS: readonly StackGroupKey[] = [
  "frontend",
  "backend",
  "database",
  "apis_services",
  "authentication",
  "hosting",
];

function validateStack(raw: unknown): { stack: StackRecommendationItem[]; error: string | null } {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { stack: [], error: "Stack must include recommendations across platform layers." };
  }
  const items: StackRecommendationItem[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const rawGroup = str(o.group, 40) as StackGroupKey;
    const group = VALID_STACK_GROUPS.includes(rawGroup) ? rawGroup : "frontend";
    const name = str(o.name, 100);
    const purpose = str(o.purpose, 220);
    const why_here = str(o.why_here, 260);
    if (!name || !purpose || !why_here) continue;
    items.push({
      group,
      name,
      required: Boolean(o.required),
      purpose,
      why_here,
      alternative: str(o.alternative, 120) || null,
    });
  }
  if (items.length < 3) {
    return { stack: [], error: "Stack section missing valid items with purpose and why_here." };
  }
  return { stack: items, error: null };
}

function validateArchitecture(
  raw: unknown
): { architecture: BlueprintSections["architecture"] | null; error: string | null } {
  if (!raw || typeof raw !== "object") {
    return { architecture: null, error: "Architecture section is missing." };
  }
  const obj = raw as Record<string, unknown>;
  const rawNodes = Array.isArray(obj.nodes) ? obj.nodes : [];
  const rawEdges = Array.isArray(obj.edges) ? obj.edges : [];

  const nodes: ArchitectureNode[] = [];
  const nodeIds = new Set<string>();
  for (const n of rawNodes) {
    if (!n || typeof n !== "object") continue;
    const o = n as Record<string, unknown>;
    const id = str(o.id, 60);
    const label = str(o.label, 80);
    if (!id || !label || nodeIds.has(id)) continue;
    nodeIds.add(id);
    const kindRaw = str(o.kind, 20);
    const kind: ArchitectureNode["kind"] =
      kindRaw === "ui" || kindRaw === "frontend" || kindRaw === "backend" || kindRaw === "database" || kindRaw === "external"
        ? kindRaw
        : "backend";
    nodes.push({ id, label, sublabel: str(o.sublabel, 100), kind, optional: Boolean(o.optional) });
  }
  if (nodes.length < 2) {
    return { architecture: null, error: "Architecture requires at least 2 connected nodes." };
  }

  const edges: ArchitectureEdge[] = [];
  for (const e of rawEdges) {
    if (!e || typeof e !== "object") continue;
    const o = e as Record<string, unknown>;
    const from = str(o.from, 60);
    const to = str(o.to, 60);
    if (!nodeIds.has(from) || !nodeIds.has(to) || from === to) continue;
    edges.push({ from, to, label: str(o.label, 60) || "Data", optional: Boolean(o.optional) });
  }
  if (edges.length < 1) {
    return { architecture: null, error: "Architecture requires at least 1 valid edge between nodes." };
  }

  const data_flow_steps = strArr(obj.data_flow_steps, 8, 220);
  if (data_flow_steps.length === 0) {
    return { architecture: null, error: "Architecture requires data_flow_steps." };
  }

  return { architecture: { nodes, edges, data_flow_steps }, error: null };
}

function validateDatabase(
  raw: unknown
): { database: BlueprintSections["database"] | null; error: string | null } {
  if (!raw || typeof raw !== "object") {
    return { database: null, error: "Database section is missing." };
  }
  const obj = raw as Record<string, unknown>;
  const rawTables = Array.isArray(obj.tables) ? obj.tables : [];
  const tables: DatabaseTable[] = [];

  for (const t of rawTables) {
    if (!t || typeof t !== "object") continue;
    const to = t as Record<string, unknown>;
    const name = str(to.name, 60);
    const purpose = str(to.purpose, 200);
    const rawFields = Array.isArray(to.fields) ? to.fields : [];
    const fields: DatabaseField[] = [];
    for (const f of rawFields) {
      if (!f || typeof f !== "object") continue;
      const fo = f as Record<string, unknown>;
      const fname = str(fo.name, 60);
      const ftype = str(fo.type, 40) || "text";
      if (!fname) continue;
      const k = fo.key === "PK" || fo.key === "FK" ? fo.key : null;
      fields.push({
        name: fname,
        type: ftype,
        key: k,
        references: k === "FK" ? str(fo.references, 100) || null : null,
      });
    }
    if (name && fields.length > 0) {
      tables.push({ name, purpose: purpose || `${name} records`, fields });
    }
  }
  if (tables.length === 0) {
    return { database: null, error: "Database must define at least 1 table with fields." };
  }

  const fieldIndex = new Map<string, Set<string>>();
  for (const tbl of tables) {
    fieldIndex.set(tbl.name.toLowerCase(), new Set(tbl.fields.map((f) => f.name.toLowerCase())));
  }

  // Strict FK verification: every FK MUST reference an existing table and existing column
  for (const tbl of tables) {
    for (const fld of tbl.fields) {
      if (fld.key === "FK") {
        if (!fld.references || !fld.references.includes(".")) {
          return { database: null, error: `Foreign key ${tbl.name}.${fld.name} is missing target reference table.column.` };
        }
        const [refTable, refCol] = fld.references.split(".");
        const refCols = fieldIndex.get((refTable ?? "").trim().toLowerCase());
        if (!refCols || !refCols.has((refCol ?? "").trim().toLowerCase())) {
          return {
            database: null,
            error: `Foreign key ${tbl.name}.${fld.name} references unknown ${fld.references}.`,
          };
        }
      }
    }
  }

  const rawRels = Array.isArray(obj.relationships) ? obj.relationships : [];
  const relationships: DatabaseRelationship[] = [];
  for (const r of rawRels) {
    if (!r || typeof r !== "object") continue;
    const ro = r as Record<string, unknown>;
    const from_table = str(ro.from_table, 60);
    const to_table = str(ro.to_table, 60);
    if (fieldIndex.has(from_table.toLowerCase()) && fieldIndex.has(to_table.toLowerCase())) {
      relationships.push({ from_table, to_table, type: str(ro.type, 20) || "1:N" });
    }
  }

  return {
    database: { tables, relationships, notes: strArr(obj.notes, 8, 220) },
    error: null,
  };
}

function sanitizeVerifiedField(
  raw: unknown,
  allowedUrlSet: Set<string>,
  allowUserVerified: boolean,
  isDocField: boolean
): VerifiedField {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const value = str(o.value, 240) || null;
  if (allowUserVerified && o.status === "verified" && value) {
    return { status: "verified", value };
  }
  // On AI generation: NEVER trust pricing/limits/auth; only trust docs URL if exact match to user-supplied link
  if (isDocField && o.status === "verified" && value && allowedUrlSet.has(value.toLowerCase())) {
    return { status: "verified", value };
  }
  return { status: "unverified", value: null };
}

function validateApis(
  raw: unknown,
  context: BlueprintProjectContext,
  allowUserVerified: boolean
): { apis: BlueprintSections["apis"] | null; error: string | null } {
  if (!raw || typeof raw !== "object") {
    return { apis: null, error: "APIs section is missing." };
  }
  const obj = raw as Record<string, unknown>;
  const allowedUrls = new Set(context.userSuppliedApiLinks.map((u) => u.trim().toLowerCase()));
  const rawItems = Array.isArray(obj.items) ? obj.items : [];
  const items: ApiServiceItem[] = [];

  for (let i = 0; i < rawItems.length; i++) {
    const it = rawItems[i];
    if (!it || typeof it !== "object") continue;
    const o = it as Record<string, unknown>;
    const name = str(o.name, 100);
    const purpose = str(o.purpose, 200);
    if (!name || !purpose) continue;
    const v = (o.verification ?? {}) as Record<string, unknown>;
    items.push({
      id: str(o.id, 60) || `api-${i + 1}`,
      name,
      purpose,
      why_needed: str(o.why_needed, 220) || purpose,
      optional: Boolean(o.optional),
      limitations_note:
        str(o.limitations_note, 220) || "Do not rely on this until verified against the provider's official documentation.",
      verification: {
        documentation_url: sanitizeVerifiedField(v.documentation_url, allowedUrls, allowUserVerified, true),
        pricing: sanitizeVerifiedField(v.pricing, allowedUrls, allowUserVerified, false),
        free_limits: sanitizeVerifiedField(v.free_limits, allowedUrls, allowUserVerified, false),
        authentication: sanitizeVerifiedField(v.authentication, allowedUrls, allowUserVerified, false),
      },
    });
  }

  const required = Boolean(obj.required) && items.some((it) => !it.optional);
  const summary_note =
    str(obj.summary_note, 240) ||
    (required
      ? "External APIs are part of the core MVP. Verify docs, quotas, and auth before building."
      : "No external API is required for the core MVP.");

  return { apis: { required, summary_note, items }, error: null };
}

function validateRoadmap(
  raw: unknown,
  context: BlueprintProjectContext
): { roadmap: BlueprintSections["roadmap"] | null; error: string | null } {
  if (!raw || typeof raw !== "object") {
    return { roadmap: null, error: "Roadmap section is missing." };
  }
  const obj = raw as Record<string, unknown>;
  const scale = parseDevelopmentTime(context.developmentTime);
  const teamCount = parseTeamCount(context.teamSize);
  const rawPhases = Array.isArray(obj.phases) ? obj.phases : [];

  const phases: RoadmapPhaseItem[] = [];
  for (const p of rawPhases) {
    if (!p || typeof p !== "object") continue;
    const po = p as Record<string, unknown>;
    const name = str(po.name, 80);
    const start = Number(po.start);
    const end = Number(po.end);
    if (!name || !Number.isFinite(start) || !Number.isFinite(end)) continue;

    const rawTasks = Array.isArray(po.tasks) ? po.tasks : [];
    const tasks = rawTasks
      .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === "object"))
      .map((t, idx) => ({
        id: str(t.id, 60) || `${name.toLowerCase().replace(/\W+/g, "-")}-${idx + 1}`,
        title: str(t.title, 140),
        assignee_role: str(t.assignee_role, 60) || "Member 1",
      }))
      .filter((t) => Boolean(t.title));

    if (tasks.length === 0) continue;
    phases.push({
      name,
      tasks,
      depends_on: strArr(po.depends_on, 6, 80),
      start: Math.max(0, Math.round(start)),
      end: Math.round(end),
      expected_outcome: str(po.expected_outcome, 180) || `${name} complete`,
    });
  }

  if (phases.length < 4) {
    return { roadmap: null, error: "Roadmap must include at least 4 delivery phases." };
  }

  const phaseNames = new Set(phases.map((p) => p.name.toLowerCase()));
  for (let i = 0; i < phases.length; i++) {
    const p = phases[i];
    if (p.start < 0 || p.end <= p.start || p.end > scale.total) {
      return {
        roadmap: null,
        error: `Roadmap phase "${p.name}" must satisfy 0 <= start < end <= ${scale.total} ${scale.unit}.`,
      };
    }
    for (const dep of p.depends_on) {
      if (!phaseNames.has(dep.toLowerCase())) {
        return { roadmap: null, error: `Roadmap dependency "${dep}" does not match an existing phase.` };
      }
    }
    if (teamCount <= 1 && i > 0 && p.start < phases[i - 1].end) {
      return {
        roadmap: null,
        error: "Solo projects must schedule roadmap phases sequentially without parallel overlaps.",
      };
    }
  }

  return {
    roadmap: {
      total_time: scale.total,
      unit: scale.unit,
      parallel_note:
        str(obj.parallel_note, 220) ||
        (teamCount > 1
          ? `Frontend and Backend phases can run in parallel for a ${teamCount}-person team within ${scale.label}.`
          : `Phases run sequentially for a solo builder within ${scale.label}.`),
      phases,
    },
    error: null,
  };
}

function validateTeam(
  raw: unknown,
  context: BlueprintProjectContext,
  roadmap: BlueprintSections["roadmap"]
): { team: BlueprintSections["team"] | null; error: string | null } {
  const allTaskIds = new Set(roadmap.phases.flatMap((p) => p.tasks.map((t) => t.id)));
  const skillsProvided = context.teamSkills.length > 0;
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const rawMembers = Array.isArray(obj.members) ? obj.members : [];
  const members: TeamMemberPlan[] = [];

  for (let i = 0; i < rawMembers.length; i++) {
    const m = rawMembers[i];
    if (!m || typeof m !== "object") continue;
    const mo = m as Record<string, unknown>;
    const label = str(mo.label, 60) || `Member ${i + 1}`;
    const role = str(mo.role, 80) || "Builder";
    const task_ids = strArr(mo.task_ids, 40, 60).filter((id) => allTaskIds.has(id));
    members.push({ label, role, task_ids });
  }

  if (members.length === 0) {
    return { team: null, error: "Team distribution requires at least 1 member." };
  }

  // Ensure every roadmap task ID is assigned to at least one member
  const assigned = new Set(members.flatMap((m) => m.task_ids));
  let rr = 0;
  for (const tid of allTaskIds) {
    if (!assigned.has(tid)) {
      members[rr % members.length].task_ids.push(tid);
      rr += 1;
    }
  }

  return {
    team: {
      skills_provided: skillsProvided,
      suggestions_note: skillsProvided
        ? `Task roles reflect your entered team skills (${context.teamSkills.join(", ")}). Reassign freely.`
        : "No team skills were entered, so roles are suggestions. Rename members and reassign tasks freely.",
      members,
    },
    error: null,
  };
}

function validateStructure(
  raw: unknown
): { structure: BlueprintSections["structure"] | null; error: string | null } {
  if (!raw || typeof raw !== "object") {
    return { structure: null, error: "Project structure section is missing." };
  }
  const obj = raw as Record<string, unknown>;
  const rawTree = Array.isArray(obj.tree) ? obj.tree : [];
  const tree: ProjectTreeEntry[] = [];
  for (const item of rawTree) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const p = str(o.path, 140);
    const purpose = str(o.purpose, 200);
    if (p && purpose) tree.push({ path: p, purpose });
  }
  if (tree.length < 3) {
    return { structure: null, error: "Project structure requires at least 3 paths with purposes." };
  }
  return {
    structure: {
      complexity_label: str(obj.complexity_label, 40) || "Focused project",
      tree: tree.slice(0, 18),
    },
    error: null,
  };
}

/**
 * Derives the Summary section strictly on the server from validated sections + project context.
 */
export function deriveBlueprintSummary(
  partial: Omit<BlueprintSections, "summary">,
  context: BlueprintProjectContext
): BlueprintSections["summary"] {
  const requiredStack = partial.stack.filter((s) => s.required).map((s) => s.name);
  const unverifiedCount = partial.apis.items.filter(
    (a) =>
      a.verification.documentation_url.status === "unverified" ||
      a.verification.pricing.status === "unverified" ||
      a.verification.free_limits.status === "unverified" ||
      a.verification.authentication.status === "unverified"
  ).length;

  const techRisks = [...context.risks];
  if (unverifiedCount > 0) {
    techRisks.unshift(`${unverifiedCount} external API integration(s) still require provider verification.`);
  }
  if (techRisks.length === 0) {
    techRisks.push("Scope discipline required to finish core flow within entered timeline.");
  }

  return {
    stack_line: requiredStack.slice(0, 4).join(", ") || "Custom project stack",
    architecture_line: `${partial.architecture.nodes.length} components, ${partial.architecture.edges.length} data flows`,
    database_line: `${partial.database.tables.length} tables, ${partial.database.relationships.length} relationships`,
    apis_line:
      partial.apis.items.length === 0
        ? "None required for MVP"
        : `${partial.apis.required ? "Required" : "None required"}; ${unverifiedCount} unverified`,
    phases_line: `${partial.roadmap.phases.length} phases over ${partial.roadmap.total_time} ${partial.roadmap.unit}`,
    team_line: `${partial.team.members.length} ${partial.team.members.length === 1 ? "builder" : "members"}, editable`,
    technical_risks: techRisks.slice(0, 4),
    mvp_scope: context.mvpScope || context.proposedSolution.slice(0, 160),
  };
}

export function validateBlueprintSections(
  raw: unknown,
  context: BlueprintProjectContext,
  options: { allowUserVerified?: boolean } = {}
): { sections: BlueprintSections; error: null } | { sections: null; error: string } {
  if (!raw || typeof raw !== "object") {
    return { sections: null, error: "Blueprint sections output must be an object." };
  }
  const obj = raw as Record<string, unknown>;
  const allowUserVerified = Boolean(options.allowUserVerified);

  const stackRes = validateStack(obj.stack);
  if (stackRes.error) return { sections: null, error: stackRes.error };

  const archRes = validateArchitecture(obj.architecture);
  if (archRes.error || !archRes.architecture) return { sections: null, error: archRes.error ?? "Invalid architecture." };

  const dbRes = validateDatabase(obj.database);
  if (dbRes.error || !dbRes.database) return { sections: null, error: dbRes.error ?? "Invalid database." };

  const apisRes = validateApis(obj.apis, context, allowUserVerified);
  if (apisRes.error || !apisRes.apis) return { sections: null, error: apisRes.error ?? "Invalid APIs." };

  const roadmapRes = validateRoadmap(obj.roadmap, context);
  if (roadmapRes.error || !roadmapRes.roadmap) return { sections: null, error: roadmapRes.error ?? "Invalid roadmap." };

  const teamRes = validateTeam(obj.team, context, roadmapRes.roadmap);
  if (teamRes.error || !teamRes.team) return { sections: null, error: teamRes.error ?? "Invalid team." };

  const structRes = validateStructure(obj.structure);
  if (structRes.error || !structRes.structure) return { sections: null, error: structRes.error ?? "Invalid structure." };

  const core = {
    stack: stackRes.stack,
    architecture: archRes.architecture,
    database: dbRes.database,
    apis: apisRes.apis,
    roadmap: roadmapRes.roadmap,
    team: teamRes.team,
    structure: structRes.structure,
  };

  return {
    sections: {
      ...core,
      summary: deriveBlueprintSummary(core, context),
    },
    error: null,
  };
}
