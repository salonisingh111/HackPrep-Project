import type {
  ProjectValidationReport,
  ProjectValidatorInput,
  RiskLevel,
  ValidationVerdict,
} from "./types";

const VERDICTS: readonly ValidationVerdict[] = [
  "Strong Fit",
  "Viable with Adjustments",
  "Over-Scoped for Constraints",
];

const LEVELS: readonly RiskLevel[] = ["High", "Medium", "Low"];

function cleanStr(val: unknown, maxLen: number): string {
  return typeof val === "string" ? val.trim().slice(0, maxLen) : "";
}

function cleanStrArray(val: unknown, minItems: number, maxItems: number): string[] | null {
  if (!Array.isArray(val)) return null;
  const items = val
    .filter((v): v is string => typeof v === "string")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, maxItems);
  return items.length >= minItems ? items : null;
}

export function validateProjectValidatorInput(
  raw: unknown
): { data: ProjectValidatorInput; error: null } | { data: null; error: string } {
  if (!raw || typeof raw !== "object") {
    return { data: null, error: "Invalid validation request payload." };
  }
  const obj = raw as Record<string, unknown>;

  const input: ProjectValidatorInput = {
    projectName: cleanStr(obj.projectName, 140),
    projectDomain: cleanStr(obj.projectDomain, 100),
    targetUsers: cleanStr(obj.targetUsers, 200),
    problemStatement: cleanStr(obj.problemStatement, 2500),
    proposedSolution: cleanStr(obj.proposedSolution, 2500),
    teamSize: cleanStr(obj.teamSize, 80),
    developmentTime: cleanStr(obj.developmentTime, 80),
    preferredStack: cleanStr(obj.preferredStack, 300),
    teamSkills: cleanStr(obj.teamSkills, 800),
    judgingCriteria: cleanStr(obj.judgingCriteria, 800),
    sourceIdeaId: typeof obj.sourceIdeaId === "string" && obj.sourceIdeaId.trim() ? obj.sourceIdeaId.trim() : null,
  };

  if (input.projectName.length < 2) {
    return { data: null, error: "Please enter a project name (at least 2 characters)." };
  }
  if (!input.projectDomain) {
    return { data: null, error: "Please specify a project domain." };
  }
  if (!input.targetUsers) {
    return { data: null, error: "Please specify target users." };
  }
  if (input.problemStatement.length < 10) {
    return { data: null, error: "Please describe the problem statement (at least 10 characters)." };
  }
  if (input.proposedSolution.length < 10) {
    return { data: null, error: "Please describe the proposed solution (at least 10 characters)." };
  }
  if (!input.teamSize) {
    return { data: null, error: "Please enter your team size." };
  }
  if (!input.developmentTime) {
    return { data: null, error: "Please enter your available development time." };
  }
  if (!input.preferredStack) {
    return { data: null, error: "Please enter a preferred stack (or 'Flexible')." };
  }

  return { data: input, error: null };
}

export function validateValidationReportJson(
  parsed: unknown
): { report: ProjectValidationReport; error: null } | { report: null; error: string } {
  if (!parsed || typeof parsed !== "object") {
    return { report: null, error: "Response is not a JSON object." };
  }
  const obj = parsed as Record<string, unknown>;

  const verdict = VERDICTS.find((v) => v === obj.verdict);
  if (!verdict) {
    return { report: null, error: "Invalid or missing validation verdict." };
  }

  const verdictSummary = cleanStr(obj.verdictSummary, 800);
  const timeAssessment = cleanStr(obj.timeAssessment, 800);
  const stackFit = cleanStr(obj.stackFit, 800);
  if (!verdictSummary || !timeAssessment || !stackFit) {
    return { report: null, error: "Missing verdict summary, time assessment, or stack fit." };
  }

  const mustBuildMvp = cleanStrArray(obj.mustBuildMvp, 2, 7);
  const postponeToV2 = cleanStrArray(obj.postponeToV2, 1, 6);
  const teamRoleSplit = cleanStrArray(obj.teamRoleSplit, 1, 6);
  const judgingAlignment = cleanStrArray(obj.judgingAlignment, 2, 6);
  const actionableNextSteps = cleanStrArray(obj.actionableNextSteps, 2, 6);

  if (!mustBuildMvp || !postponeToV2 || !teamRoleSplit || !judgingAlignment || !actionableNextSteps) {
    return { report: null, error: "Missing required MVP, role split, judging, or next-step arrays." };
  }

  if (!Array.isArray(obj.skillGaps) || !Array.isArray(obj.technicalRisks) || obj.technicalRisks.length < 1) {
    return { report: null, error: "Missing skill gaps or technical risk breakdown." };
  }

  const skillGaps = obj.skillGaps
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => ({
      skill: cleanStr(item.skill, 120),
      whyNeeded: cleanStr(item.whyNeeded, 300),
      priority: LEVELS.find((l) => l === item.priority) ?? "Medium",
      mitigation: cleanStr(item.mitigation, 300),
    }))
    .filter((item) => item.skill && item.whyNeeded && item.mitigation)
    .slice(0, 6);

  const technicalRisks = obj.technicalRisks
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => ({
      risk: cleanStr(item.risk, 180),
      impact: LEVELS.find((l) => l === item.impact) ?? "Medium",
      mitigation: cleanStr(item.mitigation, 350),
    }))
    .filter((item) => item.risk && item.mitigation)
    .slice(0, 6);

  if (technicalRisks.length < 1) {
    return { report: null, error: "At least one grounded technical risk is required." };
  }

  return {
    report: {
      verdict,
      verdictSummary,
      mustBuildMvp,
      postponeToV2,
      timeAssessment,
      teamRoleSplit,
      stackFit,
      skillGaps,
      technicalRisks,
      judgingAlignment,
      actionableNextSteps,
    },
    error: null,
  };
}
