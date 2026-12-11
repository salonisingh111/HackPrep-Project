import type { DiscoveryIdea } from "@/lib/idea-discovery/types";
import type { GeneratedIdea } from "@/lib/project-builder/idea-types";
import { saveIdeaHandoff } from "@/lib/project-builder/handoff";
import type {
  ImportableDiscoveryIdea,
  ProjectValidationReport,
  ProjectValidatorInput,
} from "./types";

export const VALIDATOR_DRAFT_STORAGE_KEY = "hackprep_validator_draft_v1";

export function isValidatorInputComplete(input: ProjectValidatorInput): boolean {
  return (
    input.projectName.trim().length >= 2 &&
    input.projectDomain.trim().length > 0 &&
    input.targetUsers.trim().length > 0 &&
    input.problemStatement.trim().length >= 10 &&
    input.proposedSolution.trim().length >= 10 &&
    input.teamSize.trim().length > 0 &&
    input.developmentTime.trim().length > 0 &&
    input.preferredStack.trim().length > 0
  );
}

export function mapDiscoveryIdeaToInput(
  idea: DiscoveryIdea,
  sourceId: string | null = null,
  domainHint = ""
): ProjectValidatorInput {
  return {
    projectName: idea.title,
    projectDomain: domainHint || "Open Innovation",
    targetUsers: idea.targetUsers.join(", "),
    problemStatement: idea.problem,
    proposedSolution: idea.solution,
    teamSize: "",
    developmentTime: idea.scope || "",
    preferredStack: idea.techStack.join(", "),
    teamSkills: "",
    judgingCriteria: idea.relevanceReason || "",
    sourceIdeaId: sourceId,
  };
}

export function mapImportableToInput(item: ImportableDiscoveryIdea): ProjectValidatorInput {
  return {
    projectName: item.projectName,
    projectDomain: item.projectDomain || "Open Innovation",
    targetUsers: item.targetUsers,
    problemStatement: item.problemStatement,
    proposedSolution: item.proposedSolution,
    teamSize: item.teamSize,
    developmentTime: item.developmentTime,
    preferredStack: item.preferredStack,
    teamSkills: "",
    judgingCriteria: "",
    sourceIdeaId: item.id,
  };
}

export function handoffValidatedIdeaToBlueprint(
  input: ProjectValidatorInput,
  report: ProjectValidationReport
) {
  const stack = input.preferredStack
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const generatedShape: GeneratedIdea = {
    title: input.projectName,
    tagline: `${input.projectDomain} · ${report.verdict}`,
    description: report.verdictSummary,
    problemStatement: input.problemStatement,
    proposedSolution: input.proposedSolution,
    targetUsers: input.targetUsers,
    features: report.mustBuildMvp,
    techStack: stack,
    difficulty:
      report.verdict === "Over-Scoped for Constraints"
        ? "Advanced"
        : report.verdict === "Viable with Adjustments"
          ? "Intermediate"
          : "Beginner",
    estimatedScope: input.developmentTime,
    whyUseful: report.judgingAlignment.join(" "),
    requiredSkills: report.skillGaps.map((g) => g.skill),
    mvp: report.mustBuildMvp.join("; "),
    technicalChallenges: report.technicalRisks.map((r) => `${r.risk}: ${r.mitigation}`),
    futureImprovements: report.postponeToV2,
  };

  saveIdeaHandoff(generatedShape, "technical-blueprint");
}
