import { Type } from "@google/genai";
import {
  type IdeaExclusionItem,
  validateGeneratedIdeasJson,
  validateSingleIdeaJson,
} from "./schema";
import {
  type DiscoveryIdea,
  type IdeaDiscoveryBrief,
  resolveEffectiveDomain,
  resolveEffectiveTime,
} from "./types";

const IDEA_OBJECT_PROPERTIES = {
  title: { type: Type.STRING },
  concept: { type: Type.STRING },
  problem: { type: Type.STRING },
  solution: { type: Type.STRING },
  targetUsers: { type: Type.ARRAY, items: { type: Type.STRING } },
  keyFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
  optionalFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
  techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
  difficulty: { type: Type.STRING },
  scope: { type: Type.STRING },
  uniqueValue: { type: Type.STRING },
  estimatedTime: { type: Type.STRING },
  requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
  feasibilitySummary: { type: Type.STRING },
  mvpRecommendation: { type: Type.STRING },
  technicalChallenges: { type: Type.ARRAY, items: { type: Type.STRING } },
  relevanceReason: { type: Type.STRING },
};

const IDEA_REQUIRED_FIELDS = [
  "title",
  "concept",
  "problem",
  "solution",
  "targetUsers",
  "keyFeatures",
  "optionalFeatures",
  "techStack",
  "difficulty",
  "scope",
  "uniqueValue",
  "estimatedTime",
  "requiredSkills",
  "feasibilitySummary",
  "mvpRecommendation",
  "technicalChallenges",
  "relevanceReason",
];

export const DISCOVERY_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    ideas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: IDEA_OBJECT_PROPERTIES,
        required: IDEA_REQUIRED_FIELDS,
      },
    },
  },
  required: ["ideas"],
};

export const SINGLE_IDEA_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: IDEA_OBJECT_PROPERTIES,
  required: IDEA_REQUIRED_FIELDS,
};

const PURPOSE_GUIDANCE: Record<IdeaDiscoveryBrief["projectPurpose"], string> = {
  Hackathon:
    "Emphasize originality, live demo potential, realistic hackathon timeline feasibility, and judging impact.",
  "Portfolio Project":
    "Emphasize architectural depth, clean demonstrable features, engineering trade-offs, and strong resume value.",
  "Learning & Skill Development":
    "Emphasize hands-on skill progression, clear milestones, and manageable complexity without overwhelming boilerplate.",
  "Real-world Problem Solving":
    "Emphasize concrete user pain points, practical utility, deployment feasibility, and maintainability.",
};

function formatBriefLines(brief: IdeaDiscoveryBrief): string[] {
  const effectiveDomain = resolveEffectiveDomain(brief);
  const effectiveTime = resolveEffectiveTime(brief);
  const techList =
    brief.preferredTechnologies.length > 0 &&
    !brief.preferredTechnologies.includes("No Preference")
      ? brief.preferredTechnologies.join(", ")
      : "No specific preference (recommend practical open-source technologies)";

  const skillList =
    brief.teamSkills.length > 0
      ? brief.teamSkills.join(", ")
      : "None provided (do NOT assume unstated skills; clearly state required skills in requiredSkills)";

  return [
    `- Domain: ${effectiveDomain}`,
    `- Project Purpose: ${brief.projectPurpose} (${PURPOSE_GUIDANCE[brief.projectPurpose]})`,
    `- Problem Context: ${brief.problemStatement || "Not specified — explore diverse grounded real-world challenges inside this domain"}`,
    `- Difficulty Target: ${brief.difficulty}`,
    `- Available Development Time: ${effectiveTime}`,
    `- Team Size: ${brief.teamSize}`,
    `- Available Team Skills: ${skillList}`,
    `- Preferred Technologies: ${techList}`,
    `- Additional Constraints: ${brief.additionalRequirements || "None"}`,
  ];
}

function formatExclusionLines(exclusions: readonly IdeaExclusionItem[]): string {
  if (exclusions.length === 0) return "";
  const subset = exclusions.slice(0, 15);
  return [
    "",
    "Previously Generated / Existing Ideas to AVOID Repeating (do NOT repeat these concepts or titles):",
    ...subset.map((item) => `- "${item.title}": ${item.concept}`),
  ].join("\n");
}

export function buildDiscoveryPrompt(
  brief: IdeaDiscoveryBrief,
  exclusions: readonly IdeaExclusionItem[] = [],
  correctionHint?: string
): string {
  return [
    `Generate exactly ${brief.ideaCount} genuinely distinct software project ideas as structured JSON matching the schema.`,
    "",
    "User Brief:",
    ...formatBriefLines(brief),
    formatExclusionLines(exclusions),
    "",
    "Strict Quality Rules:",
    `1. Return exact JSON { "ideas": [...] } with exactly ${brief.ideaCount} items.`,
    "2. Make EVERY idea meaningfully different (distinct user groups, workflows, and technical approaches — not variants of one idea).",
    "3. Respect timeline, difficulty, team size, team skills, and preferred technologies. If recommending a tech outside preferences, explain why in relevanceReason.",
    "4. Respect constraints strictly (e.g., if 'No paid APIs' or 'Must work offline' is stated, avoid paid external APIs/cloud lock-in).",
    "5. Keep 'scope' (concise build scope e.g. 'Focused MVP for 2-day sprint') and 'uniqueValue' (clear differentiation from common clones) strictly separate.",
    "6. Set 'estimatedTime' grounded in the user's timeline, include 'requiredSkills', 'feasibilitySummary', and a realistic 'mvpRecommendation'.",
    "7. Set 'difficulty' to exactly one of: Beginner, Intermediate, Advanced.",
    "8. Never claim an idea is guaranteed to win or completely original, and never fabricate statistics, benchmarks, or ratings.",
    correctionHint ? `\nCorrection needed after prior invalid response: ${correctionHint}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildSingleIdeaPrompt(params: {
  mode: "more_like_this" | "replace";
  brief: IdeaDiscoveryBrief;
  targetIdea: DiscoveryIdea;
  exclusions: readonly IdeaExclusionItem[];
  correctionHint?: string;
}): string {
  const { mode, brief, targetIdea, exclusions, correctionHint } = params;
  const directionInstruction =
    mode === "more_like_this"
      ? `Create 1 NEW project idea inspired by the domain/direction of "${targetIdea.title}" (${targetIdea.concept}), while using a meaningfully different core mechanic, workflow, or technical architecture.`
      : `Create 1 NEW replacement project idea completely distinct from "${targetIdea.title}" (${targetIdea.concept}) and all other listed ideas.`;

  return [
    directionInstruction,
    "",
    "User Brief:",
    ...formatBriefLines(brief),
    formatExclusionLines([
      { title: targetIdea.title, concept: targetIdea.concept },
      ...exclusions,
    ]),
    "",
    "Strict Rules:",
    "1. Return exact JSON for ONE idea object matching the provided schema.",
    "2. Keep scope and uniqueValue separate; set difficulty to Beginner, Intermediate, or Advanced.",
    "3. Never fabricate stats, percentages, or guarantees.",
    correctionHint ? `\nCorrection needed after prior invalid response: ${correctionHint}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export type TextModelRunner = (prompt: string) => Promise<string>;

export async function generateValidatedDiscoveryIdeas(
  brief: IdeaDiscoveryBrief,
  runModel: TextModelRunner,
  exclusions: readonly IdeaExclusionItem[] = []
): Promise<{ ideas: DiscoveryIdea[]; attempts: number }> {
  let lastError = "Invalid AI response format.";

  for (let attempt = 1; attempt <= 2; attempt++) {
    const prompt = buildDiscoveryPrompt(
      brief,
      exclusions,
      attempt === 2 ? lastError : undefined
    );
    const rawText = await runModel(prompt);

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      lastError = "Model returned malformed JSON instead of a valid JSON object.";
      continue;
    }

    const validated = validateGeneratedIdeasJson(parsedJson, brief.ideaCount, exclusions);
    if (validated.error === null) {
      return { ideas: validated.ideas, attempts: attempt };
    }
    lastError = validated.error;
  }

  throw new Error(`DISCOVERY_VALIDATION_FAILED: ${lastError}`);
}

export async function generateValidatedSingleIdea(params: {
  mode: "more_like_this" | "replace";
  brief: IdeaDiscoveryBrief;
  targetIdea: DiscoveryIdea;
  exclusions: readonly IdeaExclusionItem[];
  runModel: TextModelRunner;
}): Promise<DiscoveryIdea> {
  const combinedExclusions: IdeaExclusionItem[] = [
    { title: params.targetIdea.title, concept: params.targetIdea.concept },
    ...params.exclusions,
  ];
  let lastError = "Invalid AI response format.";

  for (let attempt = 1; attempt <= 2; attempt++) {
    const prompt = buildSingleIdeaPrompt({
      mode: params.mode,
      brief: params.brief,
      targetIdea: params.targetIdea,
      exclusions: params.exclusions,
      correctionHint: attempt === 2 ? lastError : undefined,
    });
    const rawText = await params.runModel(prompt);

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      lastError = "Model returned malformed JSON instead of a single idea JSON object.";
      continue;
    }

    const validated = validateSingleIdeaJson(parsedJson, combinedExclusions);
    if (validated.error === null) {
      return validated.idea;
    }
    lastError = validated.error;
  }

  throw new Error(`DISCOVERY_VALIDATION_FAILED: ${lastError}`);
}
