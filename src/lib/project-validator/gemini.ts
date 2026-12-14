import { Type } from "@google/genai";
import { validateValidationReportJson } from "./schema";
import type { ProjectValidationReport, ProjectValidatorInput } from "./types";

export const VALIDATOR_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    overview: {
      type: Type.OBJECT,
      properties: { summary: { type: Type.STRING } },
      required: ["summary"],
    },
    verdict: {
      type: Type.OBJECT,
      properties: {
        label: { type: Type.STRING },
        what_works: { type: Type.STRING },
        fix_first: { type: Type.STRING },
        build_first: { type: Type.STRING },
        avoid: { type: Type.STRING },
      },
      required: ["label", "what_works", "fix_first", "build_first", "avoid"],
    },
    readiness_checks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          level: { type: Type.INTEGER },
          label: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
        required: ["name", "level", "label", "reason"],
      },
    },
    idea_analysis: {
      type: Type.OBJECT,
      properties: {
        problem_clarity: { type: Type.STRING },
        target_users: { type: Type.STRING },
        solution_fit: { type: Type.STRING },
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
        missing_information: { type: Type.ARRAY, items: { type: Type.STRING } },
        improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: [
        "problem_clarity",
        "target_users",
        "solution_fit",
        "strengths",
        "weaknesses",
        "missing_information",
        "improvements",
      ],
    },
    feasibility: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          factor: { type: Type.STRING },
          status: { type: Type.STRING },
          explanation: { type: Type.STRING },
        },
        required: ["factor", "status", "explanation"],
      },
    },
    features: {
      type: Type.OBJECT,
      properties: {
        must_have: { type: Type.ARRAY, items: { type: Type.STRING } },
        optional: { type: Type.ARRAY, items: { type: Type.STRING } },
        postpone_or_remove: { type: Type.ARRAY, items: { type: Type.STRING } },
        mvp_summary: { type: Type.STRING },
      },
      required: ["must_have", "optional", "postpone_or_remove", "mvp_summary"],
    },
    skills: {
      type: Type.OBJECT,
      properties: {
        required: { type: Type.ARRAY, items: { type: Type.STRING } },
        available: { type: Type.ARRAY, items: { type: Type.STRING } },
        missing: { type: Type.ARRAY, items: { type: Type.STRING } },
        learning_plan: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["required", "available", "missing", "learning_plan"],
    },
    risks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          category: { type: Type.STRING },
          likelihood: { type: Type.STRING },
          impact: { type: Type.STRING },
          mitigation: { type: Type.STRING },
        },
        required: ["title", "category", "likelihood", "impact", "mitigation"],
      },
    },
    recommendations: {
      type: Type.OBJECT,
      properties: {
        improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
        next_steps: { type: Type.ARRAY, items: { type: Type.STRING } },
        assumptions_to_verify: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["improvements", "next_steps", "assumptions_to_verify"],
    },
    build_plan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phase: { type: Type.STRING },
          start_day: { type: Type.INTEGER },
          end_day: { type: Type.INTEGER },
        },
        required: ["phase", "start_day", "end_day"],
      },
    },
  },
  required: [
    "overview",
    "verdict",
    "readiness_checks",
    "idea_analysis",
    "feasibility",
    "features",
    "skills",
    "risks",
    "recommendations",
    "build_plan",
  ],
};

export function buildValidatorPrompt(input: ProjectValidatorInput, correctionHint?: string): string {
  const stackLine = input.techStack.length > 0 ? input.techStack.join(", ") : "Not specified";
  const skillsLine =
    input.teamSkills.length > 0
      ? input.teamSkills.join(", ")
      : "None provided by user — return [] for skills.available and explicitly note no team skills were provided";

  return [
    "Evaluate this hackathon/software project idea rigorously against real constraints and return valid JSON matching the schema.",
    "",
    "Inputs:",
    `- Project Name: ${input.projectName}`,
    `- Domain: ${input.domain}`,
    `- Target Users: ${input.targetUsers || "Not specified"}`,
    `- Problem Statement: ${input.problemStatement}`,
    `- Proposed Solution: ${input.proposedSolution}`,
    `- Team Size: ${input.teamSize}`,
    `- Development Time: ${input.developmentTime}`,
    `- Preferred Tech Stack: ${stackLine}`,
    `- Team Skills Entered by User: ${skillsLine}`,
    `- Hackathon Requirements / Judging Criteria: ${input.judgingCriteria || "Not specified"}`,
    "",
    "Strict Rules:",
    "1. Do NOT output any percentages, success probabilities, or numeric scores (e.g. no 85% or 8/10).",
    '2. "readiness_checks" MUST contain exactly 4 items with names: "problem_clarity", "scope_fit", "skill_readiness", "risk_control".',
    '3. Each readiness level MUST be integer 1 (blocked or oversized), 2 (workable with fixes), or 3 (ready), paired with a concise label and specific reason.',
    '4. "feasibility" MUST cover factors: "time", "team_size", "complexity", "resources", "dependencies", "limitations" with status "workable" | "tight" | "needs_attention".',
    '5. "skills.available" may ONLY list skills from Team Skills Entered by User. If none were provided, "skills.available" MUST be [] and learning_plan/missing must explain how to cover required skills.',
    '6. "risks" items must use likelihood/impact values "low" | "medium" | "high".',
    '7. "build_plan" must outline practical phases within the stated development time using start_day >= 1 and end_day >= start_day.',
    correctionHint ? `\nCorrection needed from prior invalid JSON response: ${correctionHint}` : "",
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

    const validated = validateValidationReportJson(parsedJson, input.teamSkills);
    if (validated.error === null) {
      return { report: validated.report, attempts: attempt };
    }
    lastError = validated.error;
  }

  throw new Error(`VALIDATOR_OUTPUT_FAILED: ${lastError}`);
}
