import { z } from "zod";
import {
  DISCOVERY_DIFFICULTIES,
  DISCOVERY_DOMAINS,
  type DiscoveryIdea,
  type IdeaDiscoveryBrief,
} from "./types";

export const IdeaDiscoveryInputSchema = z.object({
  domain: z
    .string()
    .trim()
    .min(1, "Please select a project domain before continuing.")
    .refine(
      (v) => (DISCOVERY_DOMAINS as readonly string[]).includes(v) || v.length <= 80,
      "Invalid project domain."
    ),
  problemStatement: z.string().trim().max(1500).optional().default(""),
  difficulty: z.enum(DISCOVERY_DIFFICULTIES),
  availableTime: z.string().trim().min(1, "Select available development time.").max(60),
  teamSize: z.string().trim().min(1, "Select team size.").max(40),
  preferredTechnologies: z.array(z.string().trim().min(1).max(40)).max(12).default(["No Preference"]),
  additionalRequirements: z.string().trim().max(600).optional().default(""),
  ideaCount: z.union([z.literal(3), z.literal(5)]),
});

const NonEmptyStringList = z.array(z.string().trim().min(1)).min(1);

export const DiscoveryIdeaSchema = z.object({
  title: z.string().trim().min(3).max(120),
  concept: z.string().trim().min(10).max(280),
  problem: z.string().trim().min(10).max(600),
  solution: z.string().trim().min(10).max(600),
  targetUsers: NonEmptyStringList.max(8),
  keyFeatures: NonEmptyStringList.max(8),
  optionalFeatures: z.array(z.string().trim().min(1)).max(6).default([]),
  techStack: NonEmptyStringList.max(10),
  difficulty: z.enum(DISCOVERY_DIFFICULTIES),
  scope: z.string().trim().min(4).max(320),
  uniqueValue: z.string().trim().min(8).max(400),
  technicalChallenges: NonEmptyStringList.max(6),
  relevanceReason: z.string().trim().min(8).max(400),
});

export function validateDiscoveryBrief(
  raw: unknown
): { data: IdeaDiscoveryBrief; error: null } | { data: null; error: string } {
  const parsed = IdeaDiscoveryInputSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      data: null,
      error: parsed.error.issues[0]?.message ?? "Invalid idea discovery inputs.",
    };
  }
  return { data: parsed.data, error: null };
}

function wordSet(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );
}

function jaccardSimilarity(a: string, b: string): number {
  const setA = wordSet(a);
  const setB = wordSet(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const w of setA) {
    if (setB.has(w)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function findNearDuplicateIdea(ideas: readonly DiscoveryIdea[]): string | null {
  for (let i = 0; i < ideas.length; i++) {
    for (let j = i + 1; j < ideas.length; j++) {
      const a = ideas[i];
      const b = ideas[j];
      if (a.title.toLowerCase() === b.title.toLowerCase()) {
        return `Duplicate title "${b.title}"`;
      }
      if (jaccardSimilarity(a.title, b.title) >= 0.72) {
        return `Near-duplicate titles "${a.title}" and "${b.title}"`;
      }
      if (jaccardSimilarity(a.concept, b.concept) >= 0.7) {
        return `Near-duplicate concepts between "${a.title}" and "${b.title}"`;
      }
    }
  }
  return null;
}

export function validateGeneratedIdeasJson(
  rawJson: unknown,
  expectedCount: 3 | 5
): { ideas: DiscoveryIdea[]; error: null } | { ideas: null; error: string } {
  const containerSchema = z.object({
    ideas: z.array(DiscoveryIdeaSchema),
  });
  const parsed = containerSchema.safeParse(rawJson);
  if (!parsed.success) {
    return {
      ideas: null,
      error: `Schema validation failed: ${parsed.error.issues[0]?.message ?? "invalid shape"}`,
    };
  }
  if (parsed.data.ideas.length !== expectedCount) {
    return {
      ideas: null,
      error: `Expected ${expectedCount} ideas, received ${parsed.data.ideas.length}.`,
    };
  }
  const dupReason = findNearDuplicateIdea(parsed.data.ideas);
  if (dupReason) {
    return { ideas: null, error: dupReason };
  }
  return { ideas: parsed.data.ideas, error: null };
}
