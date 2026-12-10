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

export const DISCOVERY_IDEA_COUNTS = [3, 5] as const;

export type DiscoveryDifficulty = (typeof DISCOVERY_DIFFICULTIES)[number];

export interface IdeaDiscoveryBrief {
  domain: string;
  problemStatement: string;
  difficulty: DiscoveryDifficulty;
  availableTime: string;
  teamSize: string;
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
  technicalChallenges: string[];
  relevanceReason: string;
}

export interface SavedDiscoveryIdeaRecord {
  id: string;
  requestId: string | null;
  idea: DiscoveryIdea;
  createdAt: string;
}

export interface DiscoverySessionPayload {
  requestId: string | null;
  brief: IdeaDiscoveryBrief;
  ideas: DiscoveryIdea[];
}

export const DEFAULT_DISCOVERY_BRIEF: IdeaDiscoveryBrief = {
  domain: "",
  problemStatement: "",
  difficulty: "Intermediate",
  availableTime: "24–48 Hours",
  teamSize: "3–4 Members",
  preferredTechnologies: ["No Preference"],
  additionalRequirements: "",
  ideaCount: 3,
};

export function isDiscoveryBriefReady(brief: IdeaDiscoveryBrief): boolean {
  return Boolean(
    brief.domain.trim() &&
      brief.difficulty &&
      brief.availableTime.trim() &&
      brief.teamSize.trim() &&
      brief.preferredTechnologies.length > 0 &&
      (brief.ideaCount === 3 || brief.ideaCount === 5)
  );
}
