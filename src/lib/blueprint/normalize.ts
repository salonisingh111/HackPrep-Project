import {
  EMPTY_BLUEPRINT_CONTEXT,
  INITIAL_SECTION_STATUS,
  type BlueprintProjectContext,
  type BlueprintSectionStatus,
  type BlueprintSectionStatusMap,
  type BlueprintStatus,
} from "./types";

function asStr(val: unknown, fallback = ""): string {
  return typeof val === "string" ? val : fallback;
}

function asStrList(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

/**
 * Safely normalizes arbitrary Supabase JSONB `project_context` into a complete, non-null object.
 */
export function normalizeBlueprintContext(
  raw: unknown,
  linkedProjectId?: string | null
): BlueprintProjectContext {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const rev = typeof o.sourceValidationRevision === "number" && Number.isFinite(o.sourceValidationRevision)
    ? o.sourceValidationRevision
    : null;

  return {
    projectId: linkedProjectId ?? (typeof o.projectId === "string" ? o.projectId : null),
    sourceValidationId: typeof o.sourceValidationId === "string" ? o.sourceValidationId : null,
    sourceValidationRevision: rev,
    sourceIdeaId: typeof o.sourceIdeaId === "string" ? o.sourceIdeaId : null,
    projectName: asStr(o.projectName, "Untitled Project"),
    domain: asStr(o.domain, EMPTY_BLUEPRINT_CONTEXT.domain),
    problemStatement: asStr(o.problemStatement, EMPTY_BLUEPRINT_CONTEXT.problemStatement),
    proposedSolution: asStr(o.proposedSolution, EMPTY_BLUEPRINT_CONTEXT.proposedSolution),
    targetUsers: asStr(o.targetUsers, EMPTY_BLUEPRINT_CONTEXT.targetUsers),
    mainFeatures: asStrList(o.mainFeatures),
    difficulty: asStr(o.difficulty, EMPTY_BLUEPRINT_CONTEXT.difficulty),
    developmentTime: asStr(o.developmentTime, EMPTY_BLUEPRINT_CONTEXT.developmentTime),
    teamSize: asStr(o.teamSize, EMPTY_BLUEPRINT_CONTEXT.teamSize),
    preferredTechnologies: asStrList(o.preferredTechnologies),
    teamSkills: asStrList(o.teamSkills),
    mvpScope: asStr(o.mvpScope, EMPTY_BLUEPRINT_CONTEXT.mvpScope),
    feasibilityNotes: asStrList(o.feasibilityNotes),
    risks: asStrList(o.risks),
    userSuppliedApiLinks: asStrList(o.userSuppliedApiLinks),
  };
}

function asSectionStatus(val: unknown): BlueprintSectionStatus {
  return val === "reviewed" || val === "edited" ? val : "not_reviewed";
}

export function normalizeSectionStatus(raw: unknown): BlueprintSectionStatusMap {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    stack: asSectionStatus(o.stack ?? INITIAL_SECTION_STATUS.stack),
    architecture: asSectionStatus(o.architecture ?? INITIAL_SECTION_STATUS.architecture),
    database: asSectionStatus(o.database ?? INITIAL_SECTION_STATUS.database),
    apis: asSectionStatus(o.apis ?? INITIAL_SECTION_STATUS.apis),
    roadmap: asSectionStatus(o.roadmap ?? INITIAL_SECTION_STATUS.roadmap),
    team: asSectionStatus(o.team ?? INITIAL_SECTION_STATUS.team),
    structure: asSectionStatus(o.structure ?? INITIAL_SECTION_STATUS.structure),
    summary: asSectionStatus(o.summary ?? INITIAL_SECTION_STATUS.summary),
  };
}

export function normalizeBlueprintStatus(raw: unknown): BlueprintStatus {
  return raw === "saved" || raw === "approved" ? raw : "draft";
}

/**
 * Formats an ISO timestamp deterministically in UTC across SSR and browser to prevent React hydration mismatches.
 */
export function formatUtcTimeLabel(isoValue: string): string {
  const d = new Date(isoValue);
  if (Number.isNaN(d.getTime())) return "recently";
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm} UTC`;
}

/**
 * Formats an ISO date deterministically in UTC (`DD MMM YYYY`) across SSR and browser.
 */
export function formatUtcDateLabel(isoValue: string): string {
  const d = new Date(isoValue);
  if (Number.isNaN(d.getTime())) return "Unknown date";
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
