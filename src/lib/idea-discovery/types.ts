export const DISCOVERY_DOMAINS = [
  "Healthcare",
  "Education",
  "Agriculture",
  "Finance",
  "Environment",
  "Cybersecurity",
  "Smart Cities",
  "Social Impact",
  "AI & Machine Learning",
  "Open Innovation",
  "Other",
] as const;

export const DISCOVERY_PURPOSES = [
  "Hackathon",
  "Portfolio Project",
  "Learning & Skill Development",
  "Real-world Problem Solving",
] as const;

export const DISCOVERY_DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"] as const;

export const DISCOVERY_DURATIONS = [
  "24–48 Hours",
  "1 Week",
  "2 Weeks",
  "1 Month",
  "Custom",
] as const;

export const DISCOVERY_TEAM_SIZES = [
  "Solo",
  "2 Members",
  "3–4 Members",
  "5–6 Members",
] as const;

export const DISCOVERY_TEAM_SKILL_PRESETS = [
  "Frontend Development",
  "Backend Development",
  "Database Management",
  "UI/UX Design",
  "Python",
  "Java",
  "AI/ML",
  "Cloud & Deployment",
  "Data Analysis",
] as const;

export const DISCOVERY_TECH_OPTIONS = [
  "React",
  "Next.js",
  "Python",
  "Java",
  "PHP",
  "Node.js",
  "Flutter",
  "MySQL",
  "PostgreSQL",
  "No Preference",
] as const;

export const DISCOVERY_PRACTICAL_RULES = [
  "Must use AI",
  "No paid APIs",
  "Low budget",
  "Open-source technologies preferred",
  "Must work offline",
] as const;

export const DISCOVERY_IDEA_COUNTS = [3, 5] as const;

export type DiscoveryDifficulty = (typeof DISCOVERY_DIFFICULTIES)[number];
export type DiscoveryPurpose = (typeof DISCOVERY_PURPOSES)[number];

export interface IdeaDiscoveryBrief {
  domain: string;
  customDomain: string;
  problemStatement: string;
  projectPurpose: DiscoveryPurpose;
  difficulty: DiscoveryDifficulty;
  availableTime: string;
  customTime: string;
  teamSize: string;
  teamSkills: string[];
  preferredTechnologies: string[];
  additionalRequirements: string;
  ideaCount: 3 | 5;
}

export interface DiscoveryIdea {
  title: string;
  concept: string;
  problem: string;
  solution: string;
  targetUsers: string[];
  keyFeatures: string[];
  optionalFeatures: string[];
  techStack: string[];
  difficulty: DiscoveryDifficulty;
  scope: string;
  uniqueValue: string;
  estimatedTime: string;
  requiredSkills: string[];
  feasibilitySummary: string;
  mvpRecommendation: string;
  technicalChallenges: string[];
  relevanceReason: string;
  domain?: string;
  generatedIdeaId?: string;
  projectId?: string | null;
}

export type SavedIdeaWorkflowStatus = "saved" | "validated" | "archived";

export interface SavedDiscoveryIdeaRecord {
  id: string;
  projectId?: string | null;
  requestId: string | null;
  generatedIdeaId: string | null;
  customTitle: string | null;
  domain: string;
  validatorId: string | null;
  status: SavedIdeaWorkflowStatus;
  idea: DiscoveryIdea;
  createdAt: string;
}

export interface DiscoveryHistoryItem {
  requestId: string;
  createdAt: string;
  brief: IdeaDiscoveryBrief;
  ideaCount: number;
  ideaTitles: string[];
}

export interface DiscoveryRateLimitMeta {
  limit: number;
  remaining: number;
  windowSec: number;
  resetAt: string;
}

export interface DiscoverySessionPayload {
  requestId: string | null;
  brief: IdeaDiscoveryBrief;
  ideas: DiscoveryIdea[];
  rateLimit?: DiscoveryRateLimitMeta;
  validatorLinks?: Record<string, string>;
  persistenceWarning?: string | null;
}

export const DEFAULT_DISCOVERY_BRIEF: IdeaDiscoveryBrief = {
  domain: "",
  customDomain: "",
  problemStatement: "",
  projectPurpose: "Hackathon",
  difficulty: "Intermediate",
  availableTime: "24–48 Hours",
  customTime: "",
  teamSize: "3–4 Members",
  teamSkills: [],
  preferredTechnologies: ["No Preference"],
  additionalRequirements: "",
  ideaCount: 3,
};

export function normalizePreferredTechnologies(
  technologies: readonly string[] | undefined
): string[] {
  if (!technologies || technologies.length === 0) {
    return ["No Preference"];
  }
  const cleaned = Array.from(
    new Set(technologies.map((item) => item.trim()).filter(Boolean))
  );
  const concrete = cleaned.filter((item) => item !== "No Preference");
  return concrete.length > 0 ? concrete : ["No Preference"];
}

export function togglePreferredTechnology(
  current: readonly string[],
  selectedTech: string
): string[] {
  if (selectedTech === "No Preference") {
    return ["No Preference"];
  }
  const concrete = normalizePreferredTechnologies(current).filter(
    (item) => item !== "No Preference"
  );
  const next = concrete.includes(selectedTech)
    ? concrete.filter((item) => item !== selectedTech)
    : [...concrete, selectedTech];
  return next.length > 0 ? next : ["No Preference"];
}

export function resolveEffectiveDomain(brief: Pick<IdeaDiscoveryBrief, "domain" | "customDomain">): string {
  if (brief.domain === "Other") {
    return brief.customDomain.trim();
  }
  return brief.domain.trim();
}

export function resolveEffectiveTime(brief: Pick<IdeaDiscoveryBrief, "availableTime" | "customTime">): string {
  if (brief.availableTime === "Custom") {
    return brief.customTime.trim();
  }
  return brief.availableTime.trim();
}

export function normalizeDiscoveryBrief(
  raw: Partial<IdeaDiscoveryBrief> | null | undefined,
  fallback: IdeaDiscoveryBrief = DEFAULT_DISCOVERY_BRIEF
): IdeaDiscoveryBrief {
  const merged: IdeaDiscoveryBrief = {
    ...fallback,
    ...raw,
    domain: typeof raw?.domain === "string" ? raw.domain : fallback.domain,
    customDomain: typeof raw?.customDomain === "string" ? raw.customDomain : fallback.customDomain,
    problemStatement:
      typeof raw?.problemStatement === "string" ? raw.problemStatement : fallback.problemStatement,
    projectPurpose: DISCOVERY_PURPOSES.includes(raw?.projectPurpose as DiscoveryPurpose)
      ? (raw?.projectPurpose as DiscoveryPurpose)
      : fallback.projectPurpose,
    difficulty: DISCOVERY_DIFFICULTIES.includes(raw?.difficulty as DiscoveryDifficulty)
      ? (raw?.difficulty as DiscoveryDifficulty)
      : fallback.difficulty,
    availableTime: typeof raw?.availableTime === "string" ? raw.availableTime : fallback.availableTime,
    customTime: typeof raw?.customTime === "string" ? raw.customTime : fallback.customTime,
    teamSize: typeof raw?.teamSize === "string" ? raw.teamSize : fallback.teamSize,
    teamSkills: Array.isArray(raw?.teamSkills)
      ? Array.from(new Set(raw.teamSkills.map((s) => String(s).trim()).filter(Boolean)))
      : fallback.teamSkills,
    preferredTechnologies: normalizePreferredTechnologies(
      raw?.preferredTechnologies ?? fallback.preferredTechnologies
    ),
    additionalRequirements:
      typeof raw?.additionalRequirements === "string"
        ? raw.additionalRequirements
        : fallback.additionalRequirements,
    ideaCount: raw?.ideaCount === 5 ? 5 : raw?.ideaCount === 3 ? 3 : fallback.ideaCount,
  };
  return merged;
}

export function isStepOneValid(brief: IdeaDiscoveryBrief): boolean {
  return resolveEffectiveDomain(brief).length > 0 && Boolean(brief.projectPurpose);
}

export function isStepTwoValid(brief: IdeaDiscoveryBrief): boolean {
  return resolveEffectiveTime(brief).length >= 2 && brief.teamSize.trim().length > 0;
}

export function isDiscoveryBriefReady(brief: IdeaDiscoveryBrief): boolean {
  return (
    isStepOneValid(brief) &&
    isStepTwoValid(brief) &&
    brief.preferredTechnologies.length > 0 &&
    (brief.ideaCount === 3 || brief.ideaCount === 5)
  );
}
