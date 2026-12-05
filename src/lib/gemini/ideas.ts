import "server-only";
import { Type } from "@google/genai";
import { createGeminiServerClient } from "./server";
import {
  validateGeneratedIdeasPayload,
  type GeneratedIdea,
  type IdeaGeneratorInput,
} from "@/lib/project-builder/idea-types";

const GEMINI_MODEL = "gemini-2.5-flash";
const REQUEST_TIMEOUT_MS = 45000;

const IDEA_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    ideas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          tagline: { type: Type.STRING },
          problemStatement: { type: Type.STRING },
          proposedSolution: { type: Type.STRING },
          description: { type: Type.STRING },
          targetUsers: { type: Type.STRING },
          whyUseful: { type: Type.STRING },
          features: { type: Type.ARRAY, items: { type: Type.STRING } },
          techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
          requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          difficulty: { type: Type.STRING },
          estimatedScope: { type: Type.STRING },
          mvp: { type: Type.STRING },
          technicalChallenges: { type: Type.ARRAY, items: { type: Type.STRING } },
          futureImprovements: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          "title",
          "tagline",
          "problemStatement",
          "proposedSolution",
          "description",
          "targetUsers",
          "whyUseful",
          "features",
          "techStack",
          "requiredSkills",
          "difficulty",
          "estimatedScope",
          "mvp",
          "technicalChallenges",
          "futureImprovements",
        ],
      },
    },
  },
  required: ["ideas"],
};

function buildPrompt(input: IdeaGeneratorInput): string {
  const avoidTitles =
    input.existingTitles && input.existingTitles.length > 0
      ? `Avoid repeating or closely resembling these already generated titles/concepts: ${input.existingTitles.join(", ")}.`
      : "";

  return [
    `Generate exactly ${input.ideaCount} distinct, technically realistic hackathon project ideas.`,
    `User Interests / Problem Spaces: ${input.interests.join(", ")}`,
    `Current Skills: ${input.skills.join(", ")}`,
    `Preferred Technologies: ${
      input.preferredTech.length > 0 ? input.preferredTech.join(", ") : "Any appropriate stack"
    }`,
    `Hackathon Duration: ${input.duration}`,
    `Team Size: ${input.teamSize}`,
    `Target Difficulty Level: ${input.difficulty}`,
    `Hackathon Theme or Goal: ${input.themeOrGoal || "None specified"}`,
    avoidTitles,
    "Rules:",
    "- Every idea must be practical for the exact duration, team size, and difficulty.",
    "- Keep technical explanations clear and beginner-friendly.",
    "- Avoid generic clones (no generic to-do apps, weather wrappers, or basic chatbots).",
    "- Ensure all ideas are distinct from each other in problem domain and architecture.",
  ]
    .filter(Boolean)
    .join("\n");
}

export async function generateHackathonIdeas(
  input: IdeaGeneratorInput
): Promise<GeneratedIdea[]> {
  const ai = createGeminiServerClient();

  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    setTimeout(() => reject(new Error("GEMINI_TIMEOUT")), REQUEST_TIMEOUT_MS);
  });

  const generationPromise = ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: buildPrompt(input),
    config: {
      systemInstruction:
        "You are a senior hackathon mentor and software architect helping students scope practical, buildable hackathon projects.",
      responseMimeType: "application/json",
      responseSchema: IDEA_RESPONSE_SCHEMA,
      temperature: 0.85,
    },
  });

  const response = await Promise.race([generationPromise, timeoutPromise]);
  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error("GEMINI_EMPTY_RESPONSE");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new Error("GEMINI_INVALID_JSON");
  }

  return validateGeneratedIdeasPayload(parsedJson);
}
