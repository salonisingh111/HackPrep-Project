import { z } from "zod";
import {
  DISCOVERY_DIFFICULTIES,
  DISCOVERY_DOMAINS,
  DISCOVERY_PURPOSES,
  normalizePreferredTechnologies,
  resolveEffectiveDomain,
  resolveEffectiveTime,
  type DiscoveryIdea,
  type IdeaDiscoveryBrief,
} from "./types";

export const IdeaDiscoveryInputSchema = z
  .object({
    domain: z
      .string()
      .trim()
      .min(1, "Please select a project domain before continuing.")
      .refine(
        (v) => (DISCOVERY_DOMAINS as readonly string[]).includes(v) || v.length <= 80,
        "Invalid project domain."
      ),
    customDomain: z.string().trim().max(80).optional().default(""),
    problemStatement: z.string().trim().max(1500).optional().default(""),
    projectPurpose: z.enum(DISCOVERY_PURPOSES).optional().default("Hackathon"),
    difficulty: z.enum(DISCOVERY_DIFFICULTIES),
    availableTime: z.string().trim().min(1, "Select available development time.").max(60),
    customTime: z.string().trim().max(60).optional().default(""),
    teamSize: z.string().trim().min(1, "Select team size.").max(40),
    teamSkills: z.array(z.string().trim().min(1).max(60)).max(25).optional().default([]),
    preferredTechnologies: z.array(z.string().trim().min(1).max(40)).max(15).default(["No Preference"]),
    additionalRequirements: z.string().trim().max(600).optional().default(""),
    ideaCount: z.union([z.literal(3), z.literal(5)]),
  })
  .superRefine((val, ctx) => {
    if (val.domain === "Other" && val.customDomain.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["customDomain"],
        message: "Please enter a custom domain when Other is selected.",
      });
    }
    if (val.availableTime === "Custom" && val.customTime.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["customTime"],
        message: "Please specify your custom development time.",
      });
    }
  });

const NonEmptyStringList = z.array(z.string().trim().min(1)).min(1);

export const DiscoveryIdeaSchema = z.object({
  title: z.string().trim().min(3).max(160),
  concept: z.string().trim().min(10).max(800),
  problem: z.string().trim().min(10).max(1500),
  solution: z.string().trim().min(10).max(1500),
  targetUsers: NonEmptyStringList.max(10),
  keyFeatures: NonEmptyStringList.max(10),
  optionalFeatures: z.array(z.string().trim().min(1)).max(8).default([]),
  techStack: NonEmptyStringList.max(12),
  difficulty: z.enum(DISCOVERY_DIFFICULTIES),
  scope: z.string().trim().min(4).max(800),
  uniqueValue: z.string().trim().min(8).max(1000),
  estimatedTime: z.string().trim().min(2).max(160),
  requiredSkills: NonEmptyStringList.max(12),
  feasibilitySummary: z.string().trim().min(10).max(1200),
  mvpRecommendation: z.string().trim().min(10).max(1200),
  technicalChallenges: NonEmptyStringList.max(8),
  relevanceReason: z.string().trim().min(8).max(1200),
  domain: z.string().trim().max(120).optional(),
  generatedIdeaId: z.string().trim().max(80).optional(),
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

  const cleaned: IdeaDiscoveryBrief = {
    ...parsed.data,
    domain: parsed.data.domain,
    customDomain: parsed.data.domain === "Other" ? parsed.data.customDomain.trim() : "",
    availableTime: parsed.data.availableTime,
    customTime: parsed.data.availableTime === "Custom" ? parsed.data.customTime.trim() : "",
    teamSkills: Array.from(new Set(parsed.data.teamSkills.map((s) => s.trim()).filter(Boolean))),
    preferredTechnologies: normalizePreferredTechnologies(parsed.data.preferredTechnologies),
  };

  if (!resolveEffectiveDomain(cleaned) || !resolveEffectiveTime(cleaned)) {
    return { data: null, error: "Domain and development time are required." };
  }

  return { data: cleaned, error: null };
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

export function jaccardSimilarity(a: string, b: string): number {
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

export interface IdeaExclusionItem {
  title: string;
  concept: string;
}

export function findNearDuplicateIdea(
  ideas: readonly DiscoveryIdea[],
  exclusions: readonly IdeaExclusionItem[] = []
): string | null {
  for (let i = 0; i < ideas.length; i++) {
    for (let j = i + 1; j < ideas.length; j++) {
      const a = ideas[i];
      const b = ideas[j];
      if (a.title.toLowerCase() === b.title.toLowerCase()) {
        return `Duplicate title "${b.title}"`;
      }
      if (jaccardSimilarity(a.title, b.title) >= 0.7) {
        return `Near-duplicate titles "${a.title}" and "${b.title}"`;
      }
      if (jaccardSimilarity(`${a.concept} ${a.solution}`, `${b.concept} ${b.solution}`) >= 0.65) {
        return `Near-duplicate concepts between "${a.title}" and "${b.title}"`;
      }
    }

    for (const prev of exclusions) {
      if (ideas[i].title.toLowerCase() === prev.title.toLowerCase()) {
        return `Repeated previously generated title "${prev.title}"`;
      }
      if (jaccardSimilarity(ideas[i].title, prev.title) >= 0.72) {
        return `Too similar in title to previous idea "${prev.title}"`;
      }
      if (prev.concept && jaccardSimilarity(ideas[i].concept, prev.concept) >= 0.68) {
        return `Too similar in concept to previous idea "${prev.title}"`;
      }
    }
  }
  return null;
}

export function validateGeneratedIdeasJson(
  rawJson: unknown,
  expectedCount: 3 | 5,
  exclusions: readonly IdeaExclusionItem[] = []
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
  const dupReason = findNearDuplicateIdea(parsed.data.ideas, exclusions);
  if (dupReason) {
    return { ideas: null, error: dupReason };
  }
  return { ideas: parsed.data.ideas, error: null };
}

export function validateSingleIdeaJson(
  rawJson: unknown,
  exclusions: readonly IdeaExclusionItem[] = []
): { idea: DiscoveryIdea; error: null } | { idea: null; error: string } {
  const parsed = DiscoveryIdeaSchema.safeParse(rawJson);
  if (!parsed.success) {
    return {
      idea: null,
      error: `Schema validation failed: ${parsed.error.issues[0]?.message ?? "invalid shape"}`,
    };
  }
  const dupReason = findNearDuplicateIdea([parsed.data], exclusions);
  if (dupReason) {
    return { idea: null, error: dupReason };
  }
  return { idea: parsed.data, error: null };
}
