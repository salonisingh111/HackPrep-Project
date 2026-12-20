import type { ProjectValidatorInput, SavedValidationRecord } from "@/lib/project-validator/types";
import { BLUEPRINT_HANDOFF_STORAGE_KEY } from "@/lib/project-validator/mappers";
import { readIdeaHandoff } from "@/lib/project-builder/handoff";
import {
  DISCOVERY_DOMAINS,
  DISCOVERY_DURATIONS,
  DISCOVERY_TEAM_SIZES,
} from "@/lib/idea-discovery/types";
import {
  BLUEPRINT_REQUIRED_REVIEW_KEYS,
  EMPTY_BLUEPRINT_CONTEXT,
  type BlueprintProjectContext,
  type BlueprintSectionKey,
  type BlueprintSectionStatusMap,
  type BlueprintSections,
} from "./types";

/**
 * Maps a validated Project Validator record cleanly into a BlueprintProjectContext
 * without re-asking any field already present.
 */
export function mapValidationToBlueprintContext(
  record: SavedValidationRecord
): BlueprintProjectContext {
  const { input, report } = record;
  const mustHaveTitles = report.features.must_have.map((f) => f.title);

  return {
    projectId: record.projectId ?? input.projectId ?? null,
    sourceValidationId: record.id,
    sourceValidationRevision: record.revision,
    sourceIdeaId: input.sourceIdeaId ?? record.sourceIdeaId ?? null,
    projectName: input.projectName,
    domain: input.domain,
    problemStatement: input.problemStatement,
    proposedSolution: input.proposedSolution,
    targetUsers: input.targetUsers || report.idea_analysis.target_users,
    mainFeatures: mustHaveTitles,
    difficulty:
      input.developmentTime.toLowerCase().includes("hour") ? "Focused Hackathon" : "Intermediate",
    developmentTime: input.developmentTime,
    teamSize: input.teamSize,
    preferredTechnologies: input.techStack,
    teamSkills: input.teamSkills,
    mvpScope: report.verdict.recommended_mvp_summary || report.features.mvp_summary,
    feasibilityNotes: report.feasibility
      .filter((f) => f.status !== "workable")
      .map((f) => `${f.factor.replace("_", " ")}: ${f.explanation}`),
    risks: report.risks.slice(0, 4).map((r) => `${r.title} (${r.mitigation})`),
    userSuppliedApiLinks: [],
  };
}

export function countReviewedRequiredSections(statusMap: BlueprintSectionStatusMap): number {
  return BLUEPRINT_REQUIRED_REVIEW_KEYS.filter(
    (k) => statusMap[k] === "reviewed" || statusMap[k] === "edited"
  ).length;
}

export function areAllCoreSectionsReviewed(statusMap: BlueprintSectionStatusMap): boolean {
  return countReviewedRequiredSections(statusMap) === BLUEPRINT_REQUIRED_REVIEW_KEYS.length;
}

export function countUnverifiedApiItems(sections: BlueprintSections): number {
  return sections.apis.items.filter((item) => {
    const v = item.verification;
    return (
      v.documentation_url.status === "unverified" ||
      v.pricing.status === "unverified" ||
      v.free_limits.status === "unverified" ||
      v.authentication.status === "unverified"
    );
  }).length;
}

/** Reads pre-filled Blueprint context from sessionStorage (Validator or Idea Generator handoff). */
export function resolveBlueprintHandoffFromStorage(
  fromParam: string | null
): BlueprintProjectContext | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(BLUEPRINT_HANDOFF_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as {
        validationId?: string | null;
        input?: ProjectValidatorInput;
        revision?: number | null;
        mvpScope?: string;
        feasibilityNotes?: string[];
        risks?: string[];
      };
      if (parsed.input?.projectName) {
        return {
          ...EMPTY_BLUEPRINT_CONTEXT,
          projectId: parsed.input.projectId ?? null,
          sourceValidationId: parsed.validationId ?? fromParam,
          sourceValidationRevision: parsed.revision ?? null,
          sourceIdeaId: parsed.input.sourceIdeaId ?? null,
          projectName: parsed.input.projectName ?? "",
          domain: parsed.input.domain ?? "",
          problemStatement: parsed.input.problemStatement ?? "",
          proposedSolution: parsed.input.proposedSolution ?? "",
          targetUsers: parsed.input.targetUsers ?? "",
          developmentTime: parsed.input.developmentTime ?? "2 Weeks",
          teamSize: parsed.input.teamSize ?? "2 Members",
          preferredTechnologies: Array.isArray(parsed.input.techStack) ? parsed.input.techStack : [],
          teamSkills: Array.isArray(parsed.input.teamSkills) ? parsed.input.teamSkills : [],
          mvpScope: parsed.mvpScope || parsed.input.proposedSolution || "",
          feasibilityNotes: Array.isArray(parsed.feasibilityNotes) ? parsed.feasibilityNotes : [],
          risks: Array.isArray(parsed.risks) ? parsed.risks : [],
        };
      }
    }

    const legacy = readIdeaHandoff();
    if (legacy && legacy.targetTool === "technical-blueprint") {
      return {
        ...EMPTY_BLUEPRINT_CONTEXT,
        projectName: legacy.idea.title,
        problemStatement: legacy.idea.problemStatement,
        proposedSolution: legacy.idea.proposedSolution,
        targetUsers: legacy.idea.targetUsers,
        mainFeatures: legacy.idea.features,
        preferredTechnologies: legacy.idea.techStack,
        teamSkills: legacy.idea.requiredSkills,
        mvpScope: legacy.idea.mvp,
        risks: legacy.idea.technicalChallenges,
      };
    }
  } catch {
    return null;
  }
  return null;
}

/** Returns domain, team size, and duration option lists including custom/legacy values. */
export function getBlueprintFieldOptions(context: BlueprintProjectContext) {
  const domainOptions =
    context.domain && !(DISCOVERY_DOMAINS as readonly string[]).includes(context.domain)
      ? [...DISCOVERY_DOMAINS, context.domain]
      : [...DISCOVERY_DOMAINS];
  const teamSizeOptions =
    context.teamSize && !(DISCOVERY_TEAM_SIZES as readonly string[]).includes(context.teamSize)
      ? [context.teamSize, ...DISCOVERY_TEAM_SIZES]
      : [...DISCOVERY_TEAM_SIZES];
  const baseDurations = DISCOVERY_DURATIONS.filter((d) => d !== "Custom");
  const durationOptions =
    context.developmentTime && !(baseDurations as readonly string[]).includes(context.developmentTime)
      ? [context.developmentTime, ...baseDurations]
      : baseDurations;
  return { domainOptions, teamSizeOptions, durationOptions };
}

export function formatSectionLabel(key: BlueprintSectionKey): string {
  const labels: Record<BlueprintSectionKey, string> = {
    stack: "1. Stack",
    architecture: "2. Architecture",
    database: "3. Database",
    apis: "4. APIs",
    roadmap: "5. Roadmap",
    team: "6. Team tasks",
    structure: "7. Project structure",
    summary: "8. Summary",
  };
  return labels[key];
}

export function computeRoadmapDueDateIso(
  endOffset: number,
  unit: "hours" | "days"
): string {
  const now = Date.now();
  const msOffset = unit === "hours" ? endOffset * 3_600_000 : endOffset * 86_400_000;
  return new Date(now + msOffset).toISOString();
}
