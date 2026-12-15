import type { DiscoveryIdea } from "@/lib/idea-discovery/types";
import type { GeneratedIdea } from "@/lib/project-builder/idea-types";
import { saveIdeaHandoff } from "@/lib/project-builder/handoff";
import type {
  ImportableDiscoveryIdea,
  ProjectValidationReport,
  ProjectValidatorInput,
} from "./types";

export const VALIDATOR_DRAFT_STORAGE_KEY = "hackprep_validator_draft_v2";

export function isValidatorInputComplete(input: ProjectValidatorInput): boolean {
  return (
    input.projectName.trim().length >= 2 &&
    input.domain.trim().length > 0 &&
    input.problemStatement.trim().length >= 10 &&
    input.proposedSolution.trim().length >= 10 &&
    input.teamSize.trim().length > 0 &&
    input.developmentTime.trim().length > 0
  );
}

export type ValidatorHandoffIdea = DiscoveryIdea & {
  teamSizeHint?: string;
  availableTimeHint?: string;
  teamSkillsHint?: string[];
};

export function mapDiscoveryIdeaToInput(
  idea: ValidatorHandoffIdea,
  sourceId: string | null = null,
  domainHint = ""
): ProjectValidatorInput {
  return {
    projectName: idea.title,
    domain: idea.domain || domainHint || "Open Innovation",
    problemStatement: idea.problem,
    proposedSolution: idea.solution,
    teamSize: idea.teamSizeHint ?? "",
    developmentTime: idea.availableTimeHint || idea.estimatedTime || idea.scope || "",
    targetUsers: idea.targetUsers.join(", "),
    techStack: idea.techStack,
    teamSkills: Array.isArray(idea.teamSkillsHint) ? idea.teamSkillsHint : [],
    judgingCriteria: idea.relevanceReason || "",
    sourceIdeaId: sourceId,
  };
}

export function mapImportableToInput(item: ImportableDiscoveryIdea): ProjectValidatorInput {
  return {
    projectName: item.projectName,
    domain: item.domain || "Open Innovation",
    problemStatement: item.problemStatement,
    proposedSolution: item.proposedSolution,
    teamSize: item.teamSize,
    developmentTime: item.developmentTime,
    targetUsers: item.targetUsers,
    techStack: item.techStack,
    teamSkills: [],
    judgingCriteria: "",
    sourceIdeaId: item.id,
  };
}

export function handoffValidatedIdeaToBlueprint(
  input: ProjectValidatorInput,
  report: ProjectValidationReport
) {
  const highestLevel = Math.min(...report.readiness_checks.map((c) => c.level));
  const generatedShape: GeneratedIdea = {
    title: input.projectName,
    tagline: `${input.domain} · ${report.verdict.label}`,
    description: report.overview.summary,
    problemStatement: input.problemStatement,
    proposedSolution: input.proposedSolution,
    targetUsers: input.targetUsers || report.idea_analysis.target_users,
    features: report.features.must_have,
    techStack: input.techStack,
    difficulty: highestLevel === 1 ? "Advanced" : highestLevel === 2 ? "Intermediate" : "Beginner",
    estimatedScope: input.developmentTime,
    whyUseful: report.verdict.what_works,
    requiredSkills: report.skills.required,
    mvp: report.features.mvp_summary,
    technicalChallenges: report.risks.map((r) => `${r.title}: ${r.mitigation}`),
    futureImprovements: report.features.postpone_or_remove,
  };

  saveIdeaHandoff(generatedShape, "technical-blueprint");
}

export function extractChecklistItems(report: ProjectValidationReport): string[] {
  const raw = [
    report.verdict.fix_first,
    ...report.idea_analysis.improvements,
    ...report.idea_analysis.missing_information,
    ...report.recommendations.improvements,
  ]
    .map((s) => s.trim())
    .filter(Boolean);
  return Array.from(new Set(raw)).slice(0, 6);
}
