import { Type } from "@google/genai";
import { validateGeneratedIdeasJson } from "./schema";
import type { DiscoveryIdea, IdeaDiscoveryBrief } from "./types";

export const DISCOVERY_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    ideas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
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
          technicalChallenges: { type: Type.ARRAY, items: { type: Type.STRING } },
          relevanceReason: { type: Type.STRING },
        },
        required: [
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
          "technicalChallenges",
          "relevanceReason",
        ],
      },
    },
  },
  required: ["ideas"],
};

export function buildDiscoveryPrompt(brief: IdeaDiscoveryBrief, correctionHint?: string): string {
  const techList =
    brief.preferredTechnologies.length > 0 &&
    !brief.preferredTechnologies.includes("No Preference")
      ? brief.preferredTechnologies.join(", ")
      : "No specific preference (recommend practical open technologies)";

  return [
    `Generate exactly ${brief.ideaCount} distinct software project ideas as structured JSON matching the provided schema.`,
    "",
    "User Brief:",
    `- Domain: ${brief.domain}`,
    `- Problem Context: ${brief.problemStatement || "Not specified — generate diverse practical ideas within the domain"}`,
    `- Difficulty Target: ${brief.difficulty}`,
    `- Available Time: ${brief.availableTime}`,
    `- Team Size: ${brief.teamSize}`,
    `- Preferred Technologies: ${techList}`,
    `- Additional Rules: ${brief.additionalRequirements || "None"}`,
    "",
    "Strict Rules:",
    `1. Return exact JSON { "ideas": [...] } with exactly ${brief.ideaCount} items.`,
    "2. Make EVERY idea meaningfully different: distinct target users, distinct core mechanics, and distinct technical approaches.",
    "3. Respect the requested difficulty, available development time scope, team size, preferred technologies, and additional rules.",
    "4. Set difficulty for each idea to exactly one of: Beginner, Intermediate, Advanced.",
    "5. Do NOT invent statistics, percentages, fake market valuations, fake benchmarks, or success ratings.",
    "6. Use concrete, grounded technical challenges and a clear 'relevanceReason' explaining why the idea fits the user's brief.",
    correctionHint ? `\nCorrection from prior invalid response: ${correctionHint}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export type TextModelRunner = (prompt: string) => Promise<string>;

export async function generateValidatedDiscoveryIdeas(
  brief: IdeaDiscoveryBrief,
  runModel: TextModelRunner
): Promise<{ ideas: DiscoveryIdea[]; attempts: number }> {
  let lastError = "Invalid AI response format.";

  for (let attempt = 1; attempt <= 2; attempt++) {
    const prompt = buildDiscoveryPrompt(brief, attempt === 2 ? lastError : undefined);
    const rawText = await runModel(prompt);

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      lastError = "Model returned malformed JSON instead of valid JSON object.";
      continue;
    }

    const validated = validateGeneratedIdeasJson(parsedJson, brief.ideaCount);
    if (validated.error === null) {
      return { ideas: validated.ideas, attempts: attempt };
    }
    lastError = validated.error;
  }

  throw new Error(`DISCOVERY_VALIDATION_FAILED: ${lastError}`);
}
