import type { SavedValidationRecord } from "@/lib/project-validator/types";
import {
  BLUEPRINT_REQUIRED_REVIEW_KEYS,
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
