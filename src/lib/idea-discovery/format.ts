import { downloadBlocksAsPdf, safePdfFilename, type PdfBlock } from "@/lib/pdf/download-pdf";
import type { DiscoveryIdea } from "./types";

export function formatDiscoveryIdeaAsText(idea: DiscoveryIdea, domainLabel?: string): string {
  const domain = idea.domain || domainLabel || "General";
  return [
    `# ${idea.title}`,
    `Domain: ${domain} | Difficulty: ${idea.difficulty} | Est. Time: ${idea.estimatedTime}`,
    "",
    `Overview: ${idea.concept}`,
    "",
    `Problem Statement:`,
    idea.problem,
    "",
    `Proposed Solution:`,
    idea.solution,
    "",
    `Target Users: ${idea.targetUsers.join(", ")}`,
    `Estimated Scope: ${idea.scope}`,
    `Unique Value: ${idea.uniqueValue}`,
    `MVP Recommendation: ${idea.mvpRecommendation}`,
    `Feasibility: ${idea.feasibilitySummary}`,
    "",
    `Core Features:`,
    ...idea.keyFeatures.map((f) => `- ${f}`),
    ...(idea.optionalFeatures.length > 0
      ? ["", "Optional Features:", ...idea.optionalFeatures.map((f) => `- ${f}`)]
      : []),
    "",
    `Suggested Tech Stack: ${idea.techStack.join(", ")}`,
    `Required Skills: ${idea.requiredSkills.join(", ")}`,
    "",
    `Technical Challenges:`,
    ...idea.technicalChallenges.map((c) => `- ${c}`),
    "",
    `Why It Fits: ${idea.relevanceReason}`,
  ].join("\n");
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function exportDiscoveryIdeaAsPdf(idea: DiscoveryIdea, domainLabel?: string): boolean {
  const domain = idea.domain || domainLabel || "Project Idea";
  const blocks: PdfBlock[] = [
    { type: "title", text: idea.title },
    { type: "subtitle", text: `${domain} | ${idea.difficulty} | ${idea.estimatedTime} | Generated via HackPrep Idea Discovery` },
    { type: "divider" },
    { type: "text", text: `Overview: ${idea.concept}` },
    { type: "heading", text: "Problem Statement" },
    { type: "text", text: idea.problem },
    { type: "heading", text: "Proposed Solution" },
    { type: "text", text: idea.solution },
    { type: "heading", text: "Scope & Unique Value" },
    { type: "bullet", text: `Estimated Scope: ${idea.scope}` },
    { type: "bullet", text: `Unique Value: ${idea.uniqueValue}` },
    { type: "bullet", text: `Target Users: ${idea.targetUsers.join(", ") || "Hackathon users"}` },
    { type: "heading", text: "Core Features" },
    ...idea.keyFeatures.map((f): PdfBlock => ({ type: "bullet", text: f })),
    { type: "heading", text: "Tech Stack & Skills" },
    { type: "bullet", text: `Suggested Stack: ${idea.techStack.join(", ") || "Flexible"}` },
    { type: "bullet", text: `Required Skills: ${idea.requiredSkills.join(", ") || "General development"}` },
    { type: "heading", text: "MVP & Feasibility" },
    { type: "text", text: `MVP Recommendation: ${idea.mvpRecommendation}` },
    { type: "text", text: `Feasibility: ${idea.feasibilitySummary}` },
    { type: "heading", text: "Technical Challenges" },
    ...idea.technicalChallenges.map((c): PdfBlock => ({ type: "bullet", text: c })),
    { type: "heading", text: "Why This Fits Your Brief" },
    { type: "text", text: idea.relevanceReason },
  ];
  return downloadBlocksAsPdf(safePdfFilename(`${idea.title}-idea-brief`), blocks);
}
