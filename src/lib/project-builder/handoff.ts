import type { GeneratedIdea } from "./idea-types";

const HANDOFF_STORAGE_KEY = "hackprep_selected_idea_handoff";

export interface IdeaHandoffPayload {
  idea: GeneratedIdea;
  targetTool: "idea-analyzer" | "technical-blueprint";
  storedAt: string;
}

export function saveIdeaHandoff(
  idea: GeneratedIdea,
  targetTool: "idea-analyzer" | "technical-blueprint"
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: IdeaHandoffPayload = {
      idea,
      targetTool,
      storedAt: new Date().toISOString(),
    };
    window.sessionStorage.setItem(HANDOFF_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage failures in restricted browsing modes.
  }
}

export function readIdeaHandoff(): IdeaHandoffPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(HANDOFF_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<IdeaHandoffPayload>;
    if (!parsed || !parsed.idea || typeof parsed.idea.title !== "string") {
      return null;
    }
    return parsed as IdeaHandoffPayload;
  } catch {
    return null;
  }
}

export function formatIdeaAsText(idea: GeneratedIdea): string {
  return [
    `${idea.title} — ${idea.tagline}`,
    `Difficulty: ${idea.difficulty} | Scope: ${idea.estimatedScope}`,
    "",
    `Problem Statement: ${idea.problemStatement}`,
    `Proposed Solution: ${idea.proposedSolution}`,
    `Description: ${idea.description}`,
    `Target Users: ${idea.targetUsers}`,
    `Why Useful: ${idea.whyUseful}`,
    "",
    `Main Features:\n${idea.features.map((f) => `- ${f}`).join("\n")}`,
    `Recommended Tech Stack: ${idea.techStack.join(", ")}`,
    `Required Skills: ${idea.requiredSkills.join(", ")}`,
    `Suggested MVP: ${idea.mvp}`,
    `Technical Challenges:\n${idea.technicalChallenges.map((c) => `- ${c}`).join("\n")}`,
    `Future Improvements:\n${idea.futureImprovements.map((i) => `- ${i}`).join("\n")}`,
  ].join("\n");
}
