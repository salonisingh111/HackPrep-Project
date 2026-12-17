import { Type, type Schema } from "@google/genai";
import { validateValidationReportJson } from "./schema";
import { parseDevelopmentTime } from "./time-scale";
import type { ProjectValidationReport, ProjectValidatorInput } from "./types";

const FEATURE_LIST_SCHEMA: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      effort: { type: Type.STRING, enum: ["Small", "Medium", "Large"] },
    },
    required: ["title", "effort"],
  },
};

export const VALIDATOR_RESPONSE_SCHEMA: Schema = {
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
        original_idea_assessment: { type: Type.STRING },
        label: { type: Type.STRING },
        reason: { type: Type.STRING },
        what_works: { type: Type.ARRAY, items: { type: Type.STRING } },
        fix_first: { type: Type.ARRAY, items: { type: Type.STRING } },
        build_first: { type: Type.ARRAY, items: { type: Type.STRING } },
        avoid: { type: Type.ARRAY, items: { type: Type.STRING } },
        recommended_mvp_summary: { type: Type.STRING },
      },
      required: [
        "original_idea_assessment",
        "label",
        "reason",
        "what_works",
        "fix_first",
        "build_first",
        "avoid",
        "recommended_mvp_summary",
      ],
    },
    readiness_checks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            enum: ["problem_clarity", "scope_fit", "skill_readiness", "risk_control"],
          },
          level: { type: Type.INTEGER, nullable: true },
          label: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
        required: ["name", "level", "label", "reason"],
      },
    },
    fix_items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          type: { type: Type.STRING, enum: ["action", "missing_info"] },
          priority: { type: Type.STRING, enum: ["critical", "recommended"] },
          title: { type: Type.STRING },
          source_section: {
            type: Type.STRING,
            enum: ["sec-1", "sec-2", "sec-3", "sec-4", "sec-5", "sec-6", "sec-judging"],
          },
          suggested_value: { type: Type.STRING },
          field_to_update: {
            type: Type.STRING,
            enum: [
              "proposedSolution",
              "problemStatement",
              "techStack",
              "teamSkills",
              "targetUsers",
              "judgingCriteria",
            ],
          },
        },
        required: ["id", "type", "priority", "title", "source_section"],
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
          factor: {
            type: Type.STRING,
            enum: ["time", "team_size", "complexity", "resources", "dependencies", "limitations"],
          },
          status: { type: Type.STRING, enum: ["workable", "tight", "needs_attention"] },
          explanation: { type: Type.STRING },
        },
        required: ["factor", "status", "explanation"],
      },
    },
    features: {
      type: Type.OBJECT,
      properties: {
        must_have: FEATURE_LIST_SCHEMA,
        optional: FEATURE_LIST_SCHEMA,
        postpone_or_remove: FEATURE_LIST_SCHEMA,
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
          likelihood: { type: Type.STRING, enum: ["low", "medium", "high"] },
          impact: { type: Type.STRING, enum: ["low", "medium", "high"] },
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
    judging_criteria_check: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          criterion: { type: Type.STRING },
          status: { type: Type.STRING, enum: ["covered", "partly", "not_covered"] },
          reason: { type: Type.STRING },
        },
        required: ["criterion", "status", "reason"],
      },
    },
    build_plan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phase: { type: Type.STRING },
          start: { type: Type.INTEGER },
          end: { type: Type.INTEGER },
          unit: { type: Type.STRING, enum: ["hours", "days"] },
        },
        required: ["phase", "start", "end", "unit"],
      },
    },
  },
  required: [
    "overview",
    "verdict",
    "readiness_checks",
    "fix_items",
    "idea_analysis",
    "feasibility",
    "features",
    "skills",
    "risks",
    "recommendations",
    "judging_criteria_check",
    "build_plan",
  ],
};

export function buildValidatorPrompt(input: ProjectValidatorInput, retryReason?: string): string {
  const hasSkills = input.teamSkills.length > 0;
  const hasJudging = Boolean(input.judgingCriteria.trim());
  const scale = parseDevelopmentTime(input.developmentTime);

  return [
    "You are a senior software architect and hackathon evaluator for HackPrep.",
    "Evaluate this project pragmatically against the user's real constraints.",
    "",
    "STRICT GROUNDING RULES:",
    "- Do NOT invent percentages, probabilities, success rates, or numeric feasibility scores.",
    "- VERDICT FIRST: Judge the ORIGINAL submitted idea directly in verdict.original_idea_assessment (e.g. 'Too broad for 48 hours with 2 members'). Put any reduced/scoped alternative separately in verdict.recommended_mvp_summary. Never silently pretend the reduced MVP was the original idea.",
    "- Readiness scale: 1 = Blocked or oversized, 2 = Workable with fixes, 3 = Ready.",
    hasSkills
      ? `- Team skills entered: ${input.teamSkills.join(", ")}. Compare required vs entered skills ONLY.`
      : "- Team skills were NOT provided: set skill_readiness to { name: 'skill_readiness', level: null, label: 'Not assessed', reason: 'Add your team skills to assess this.' } and leave skills.available = [] and skills.missing = [].",
    "- Fix items: output 3 to 5 typed items in fix_items. Use type='action' for concrete scope/solution edits (include suggested_value as replacement text and field_to_update='proposedSolution' or 'problemStatement') and type='missing_info' when structured details like techStack, teamSkills, targetUsers, or judgingCriteria are missing.",
    `- Build plan scaling: Total budget is ${scale.total} ${scale.unit}. Output 4 ordered sequential phases using unit='${scale.unit}' with integer start >= 0, end > start, end <= ${scale.total}, and NO overlapping or identical bars (phase i+1 start >= phase i end).`,
    "- Features: give each item a realistic effort ('Small' | 'Medium' | 'Large').",
    hasJudging
      ? `- Judging criteria check: break down '${input.judgingCriteria}' into individual criteria and rate each 'covered' | 'partly' | 'not_covered' with a short reason.`
      : "- No judging criteria entered: return judging_criteria_check = [].",
    "- Never invent fake citations or unentered facts.",
    retryReason ? `\nPREVIOUS OUTPUT ERROR (FIX STRICTLY): ${retryReason}` : "",
    "",
    "PROJECT INPUTS:",
    `- Name: ${input.projectName}`,
    `- Domain: ${input.domain}`,
    `- Target Users: ${input.targetUsers || "Not specified"}`,
    `- Problem Statement: ${input.problemStatement}`,
    `- Proposed Solution: ${input.proposedSolution}`,
    `- Team Size: ${input.teamSize}`,
    `- Development Time: ${input.developmentTime} (${scale.total} ${scale.unit})`,
    `- Preferred Stack: ${input.techStack.length > 0 ? input.techStack.join(", ") : "None specified"}`,
    `- Team Skills: ${hasSkills ? input.teamSkills.join(", ") : "None specified"}`,
    `- Judging Criteria: ${input.judgingCriteria || "None specified"}`,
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

    const validated = validateValidationReportJson(parsedJson, input.teamSkills, {
      developmentTime: input.developmentTime,
      judgingCriteria: input.judgingCriteria,
      isFreshAiOutput: true,
      allowBuildPlanRepair: attempt === 2,
    });
    if (validated.error === null) {
      return { report: validated.report, attempts: attempt };
    }
    lastError = validated.error;
  }

  throw new Error(`VALIDATOR_OUTPUT_FAILED: ${lastError}`);
}
