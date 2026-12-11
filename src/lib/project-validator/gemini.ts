import { Type } from "@google/genai";
import { validateValidationReportJson } from "./schema";
import type { ProjectValidationReport, ProjectValidatorInput } from "./types";

export const VALIDATOR_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    verdict: { type: Type.STRING },
    verdictSummary: { type: Type.STRING },
    mustBuildMvp: { type: Type.ARRAY, items: { type: Type.STRING } },
    postponeToV2: { type: Type.ARRAY, items: { type: Type.STRING } },
    timeAssessment: { type: Type.STRING },
    teamRoleSplit: { type: Type.ARRAY, items: { type: Type.STRING } },
    stackFit: { type: Type.STRING },
    skillGaps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          whyNeeded: { type: Type.STRING },
          priority: { type: Type.STRING },
          mitigation: { type: Type.STRING },
        },
        required: ["skill", "whyNeeded", "priority", "mitigation"],
      },
    },
    technicalRisks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          risk: { type: Type.STRING },
          impact: { type: Type.STRING },
          mitigation: { type: Type.STRING },
        },
        required: ["risk", "impact", "mitigation"],
      },
    },
    judgingAlignment: { type: Type.ARRAY, items: { type: Type.STRING } },
    actionableNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    "verdict",
    "verdictSummary",
    "mustBuildMvp",
    "postponeToV2",
    "timeAssessment",
    "teamRoleSplit",
    "stackFit",
    "skillGaps",
    "technicalRisks",
    "judgingAlignment",
    "actionableNextSteps",
  ],
};

export function buildValidatorPrompt(
  input: ProjectValidatorInput,
  correctionHint?: string
): string {
  return [
    "Act as a senior software architect and hackathon mentor. Evaluate the following project idea realistically against the team's stated constraints and return strict structured JSON.",
    "",
    "Project Idea:",
    `- Project Name: ${input.projectName}`,
    `- Domain: ${input.projectDomain}`,
    `- Target Users: ${input.targetUsers}`,
    `- Problem Statement: ${input.problemStatement}`,
    `- Proposed Solution: ${input.proposedSolution}`,
    "",
    "Real Constraints:",
    `- Team Size: ${input.teamSize}`,
    `- Development Time: ${input.developmentTime}`,
    `- Preferred Tech Stack: ${input.preferredStack}`,
    `- Team Skills (optional): ${input.teamSkills || "Not specified — evaluate skills implied by the preferred stack and solution"}`,
    `- Judging Criteria (optional): ${input.judgingCriteria || "Standard evaluation: problem clarity, technical execution, usability, live demo readiness"}`,
    "",
    "Strict Evaluation Rules:",
    '1. Set "verdict" to EXACTLY one of: "Strong Fit", "Viable with Adjustments", "Over-Scoped for Constraints".',
    "2. Be candid and engineering-focused. Identify scope bloat if the development time or team size is tight.",
    "3. Do NOT fabricate numeric feasibility scores, win probabilities, or fake market statistics.",
    '4. For each skillGap priority and technicalRisk impact, use EXACTLY one of: "High", "Medium", "Low".',
    "5. Split scope cleanly into concrete 'mustBuildMvp' items (3-5 items) vs 'postponeToV2' items (2-4 items).",
    "6. Provide practical 'teamRoleSplit' tailored to the stated team size, realistic 'timeAssessment', and specific 'actionableNextSteps'.",
    correctionHint ? `\nCorrection from previous invalid JSON attempt: ${correctionHint}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export type ValidatorModelRunner = (prompt: string) => Promise<string>;

export async function generateProjectValidationReport(
  input: ProjectValidatorInput,
  runModel: ValidatorModelRunner
): Promise<{ report: ProjectValidationReport; attempts: number }> {
  let lastError = "Invalid AI validation format.";

  for (let attempt = 1; attempt <= 2; attempt++) {
    const prompt = buildValidatorPrompt(input, attempt === 2 ? lastError : undefined);
    const rawText = await runModel(prompt);

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      lastError = "Model returned malformed JSON instead of valid JSON.";
      continue;
    }

    const validated = validateValidationReportJson(parsedJson);
    if (validated.error === null) {
      return { report: validated.report, attempts: attempt };
    }
    lastError = validated.error;
  }

  throw new Error(`VALIDATOR_OUTPUT_FAILED: ${lastError}`);
}
