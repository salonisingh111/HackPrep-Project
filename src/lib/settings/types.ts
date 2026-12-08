export type SettingsCategory =
  | "appearance"
  | "notifications"
  | "privacy"
  | "account"
  | "ai";

export type DisplayDensity = "comfortable" | "compact";

export interface NotificationSettings {
  inApp: boolean;
  teamInvites: boolean;
  teamJoinRequests: boolean;
  teamNewMembers: boolean;
  teamUpdates: boolean;
  projectTaskAssigned: boolean;
  projectTaskDeadlines: boolean;
  projectUpdates: boolean;
  projectMilestones: boolean;
  hackathonPrep: boolean;
  hackathonDeadlines: boolean;
  hackathonSubmissions: boolean;
}

export interface PrivacySettings {
  isPublic: boolean;
  allowDiscovery: boolean;
  showSkills: boolean;
  showAchievements: boolean;
  showCollaborationAvailability: boolean;
}

export interface AiProjectPreferences {
  preferredDomains: string[];
  preferredTechnologies: string[];
  defaultDifficulty: string;
  preferredProjectType: string;
  defaultTeamSize: string;
  preferredDuration: string;
}

export interface UserSettingsData {
  notifications: NotificationSettings;
  privacy: PrivacySettings;
  aiPreferences: AiProjectPreferences;
  theme: "dark" | "day" | "system";
  density: DisplayDensity;
  isEmailVerified: boolean;
  missingTables: string[];
}

export const AI_DOMAIN_OPTIONS: readonly string[] = [
  "Artificial Intelligence",
  "Web Development",
  "Machine Learning",
  "Cybersecurity",
  "Cloud Computing",
  "Blockchain",
  "Data Science",
  "IoT",
  "Mobile Development",
];

export const AI_TECHNOLOGY_OPTIONS: readonly string[] = [
  "React",
  "Next.js",
  "JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "Node.js",
  "MySQL",
  "PostgreSQL",
  "Supabase",
  "Tailwind CSS",
  "Docker",
];

export const AI_DIFFICULTY_OPTIONS: readonly string[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
];

export const AI_PROJECT_TYPE_OPTIONS: readonly string[] = [
  "Web Application",
  "Mobile Application",
  "AI Project",
  "Data Science Project",
  "Other",
];

export const AI_TEAM_SIZE_OPTIONS: readonly string[] = [
  "Individual",
  "2 Members",
  "3 Members",
  "4 Members",
  "5 or More Members",
];

export const AI_DURATION_OPTIONS: readonly string[] = [
  "24 hours",
  "48 hours",
  "72 hours",
];

export const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  inApp: true,
  teamInvites: true,
  teamJoinRequests: true,
  teamNewMembers: true,
  teamUpdates: true,
  projectTaskAssigned: true,
  projectTaskDeadlines: true,
  projectUpdates: true,
  projectMilestones: true,
  hackathonPrep: true,
  hackathonDeadlines: true,
  hackathonSubmissions: true,
};

export const DEFAULT_PRIVACY: PrivacySettings = {
  isPublic: true,
  allowDiscovery: true,
  showSkills: true,
  showAchievements: true,
  showCollaborationAvailability: true,
};

export const DEFAULT_AI_PREFERENCES: AiProjectPreferences = {
  preferredDomains: [],
  preferredTechnologies: [],
  defaultDifficulty: "Intermediate",
  preferredProjectType: "Web Application",
  defaultTeamSize: "3 Members",
  preferredDuration: "48 hours",
};
