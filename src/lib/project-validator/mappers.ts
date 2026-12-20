import type { DiscoveryIdea, IdeaDiscoveryBrief } from "@/lib/idea-discovery/types";
import type {
  ImportableDiscoveryIdea,
  ProjectValidatorInput,
  ValidatorFixItem,
} from "./types";

export const VALIDATOR_IMPORT_STORAGE_KEY = "hackprep_validator_import_v1";
export const BLUEPRINT_HANDOFF_STORAGE_KEY = "hackprep_blueprint_handoff_v1";

/** Maps an Idea Discovery idea + brief cleanly into Project Validator inputs. */
export function mapDiscoveryIdeaToInput(
  idea: DiscoveryIdea,
  sourceIdeaId: string | null = null,
  brief?: Partial<IdeaDiscoveryBrief>,
  projectId: string | null = null
): ProjectValidatorInput {
  const domain =
    brief?.domain === "Other" && brief.customDomain?.trim()
      ? brief.customDomain.trim()
      : brief?.domain?.trim() || "Open Innovation";
  const developmentTime =
    brief?.availableTime === "Custom" && brief.customTime?.trim()
      ? brief.customTime.trim()
      : brief?.availableTime?.trim() || idea.estimatedTime || "2 Weeks";

  return {
    projectId: projectId ?? idea.projectId ?? null,
    sourceIdeaId,
    sourceIdeaTitle: idea.title,
    projectName: idea.title,
    domain,
    problemStatement: idea.problem,
    proposedSolution: idea.solution,
    targetUsers: Array.isArray(idea.targetUsers) ? idea.targetUsers.join(", ") : "",
    teamSize: brief?.teamSize?.trim() || "2 Members",
    developmentTime,
    techStack: Array.isArray(idea.techStack) ? idea.techStack : [],
    teamSkills: Array.isArray(brief?.teamSkills) ? brief.teamSkills : [],
    judgingCriteria: brief?.additionalRequirements ?? "",
  };
}

export function mapImportableToInput(idea: ImportableDiscoveryIdea): ProjectValidatorInput {
  return {
    projectId: idea.projectId ?? null,
    sourceIdeaId: idea.id,
    sourceIdeaTitle: idea.title,
    projectName: idea.title,
    domain: idea.domain || "Open Innovation",
    problemStatement: idea.problem || idea.concept,
    proposedSolution: idea.solution,
    targetUsers: idea.targetUsers.join(", "),
    teamSize: idea.teamSize || "2 Members",
    developmentTime: idea.availableTime || "2 Weeks",
    techStack: idea.techStack,
    teamSkills: [],
    judgingCriteria: idea.additionalRequirements ?? "",
  };
}

export function isValidatorInputComplete(input: ProjectValidatorInput): boolean {
  return Boolean(
    input.projectName.trim().length >= 2 &&
      input.domain.trim().length >= 2 &&
      input.problemStatement.trim().length >= 10 &&
      input.proposedSolution.trim().length >= 10 &&
      input.teamSize.trim().length >= 1 &&
      input.developmentTime.trim().length >= 1
  );
}

/** Validates structured input field lengths with clear per-field messages. */
export function getValidatorInputErrors(
  input: ProjectValidatorInput
): Partial<Record<keyof ProjectValidatorInput, string>> {
  const errors: Partial<Record<keyof ProjectValidatorInput, string>> = {};
  if (input.projectName.trim().length < 2) {
    errors.projectName = "Enter a project name (at least 2 characters).";
  }
  if (input.domain.trim().length < 2) {
    errors.domain = "Select a project domain or enter a custom one.";
  }
  if (input.problemStatement.trim().length < 10) {
    errors.problemStatement = "Describe the problem in at least 10 characters.";
  }
  if (input.proposedSolution.trim().length < 10) {
    errors.proposedSolution = "Describe your proposed solution in at least 10 characters.";
  }
  if (!input.teamSize.trim()) {
    errors.teamSize = "Select your team size.";
  }
  if (!input.developmentTime.trim()) {
    errors.developmentTime = "Select or enter your available development time.";
  }
  return errors;
}

export function handoffValidatedIdeaToBlueprint(
  input: ProjectValidatorInput,
  validationId: string | null,
  extra?: {
    revision?: number;
    mvpScope?: string;
    feasibilityNotes?: string[];
    risks?: string[];
  }
) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(
      BLUEPRINT_HANDOFF_STORAGE_KEY,
      JSON.stringify({
        validationId,
        input,
        revision: extra?.revision ?? null,
        mvpScope: extra?.mvpScope ?? "",
        feasibilityNotes: extra?.feasibilityNotes ?? [],
        risks: extra?.risks ?? [],
        handedOffAt: new Date().toISOString(),
      })
    );
  } catch {
    // Storage full or unavailable
  }
}

export function getCriticalOpenFixCount(
  fixItems: ValidatorFixItem[],
  resolvedFixes: string[]
): number {
  const resolved = new Set(resolvedFixes);
  return fixItems.filter((f) => f.priority === "critical" && !resolved.has(f.title)).length;
}
