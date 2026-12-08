import {
  AI_DIFFICULTY_OPTIONS,
  AI_DURATION_OPTIONS,
  AI_PROJECT_TYPE_OPTIONS,
  AI_TEAM_SIZE_OPTIONS,
  type AiProjectPreferences,
  type DisplayDensity,
  type NotificationSettings,
  type PrivacySettings,
} from "./types";

function asBool(raw: unknown, fallback: boolean): boolean {
  return typeof raw === "boolean" ? raw : fallback;
}

function sanitizeArray(raw: unknown, maxItems = 20, maxLen = 60): string[] {
  if (!Array.isArray(raw)) return [];
  const unique = new Set<string>();
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const cleaned = item.trim().slice(0, maxLen);
    if (cleaned) unique.add(cleaned);
    if (unique.size >= maxItems) break;
  }
  return Array.from(unique);
}

function pickAllowed(raw: unknown, allowed: readonly string[], fallback: string): string {
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  return allowed.includes(trimmed) ? trimmed : fallback;
}

export function validateNotificationSettings(raw: unknown): NotificationSettings {
  const rec = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    inApp: asBool(rec.inApp, true),
    teamInvites: asBool(rec.teamInvites, true),
    teamJoinRequests: asBool(rec.teamJoinRequests, true),
    teamNewMembers: asBool(rec.teamNewMembers, true),
    teamUpdates: asBool(rec.teamUpdates, true),
    projectTaskAssigned: asBool(rec.projectTaskAssigned, true),
    projectTaskDeadlines: asBool(rec.projectTaskDeadlines, true),
    projectUpdates: asBool(rec.projectUpdates, true),
    projectMilestones: asBool(rec.projectMilestones, true),
    hackathonPrep: asBool(rec.hackathonPrep, true),
    hackathonDeadlines: asBool(rec.hackathonDeadlines, true),
    hackathonSubmissions: asBool(rec.hackathonSubmissions, true),
  };
}

export function validatePrivacySettings(raw: unknown): PrivacySettings {
  const rec = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const isPublic = asBool(rec.isPublic, true);
  return {
    isPublic,
    allowDiscovery: isPublic ? asBool(rec.allowDiscovery, true) : false,
    showSkills: asBool(rec.showSkills, true),
    showAchievements: asBool(rec.showAchievements, true),
    showCollaborationAvailability: asBool(rec.showCollaborationAvailability, true),
  };
}

export function validateAiPreferences(raw: unknown): AiProjectPreferences {
  const rec = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    preferredDomains: sanitizeArray(rec.preferredDomains, 15, 60),
    preferredTechnologies: sanitizeArray(rec.preferredTechnologies, 20, 60),
    defaultDifficulty: pickAllowed(rec.defaultDifficulty, AI_DIFFICULTY_OPTIONS, "Intermediate"),
    preferredProjectType: pickAllowed(rec.preferredProjectType, AI_PROJECT_TYPE_OPTIONS, "Web Application"),
    defaultTeamSize: pickAllowed(rec.defaultTeamSize, AI_TEAM_SIZE_OPTIONS, "3 Members"),
    preferredDuration: pickAllowed(rec.preferredDuration, AI_DURATION_OPTIONS, "48 hours"),
  };
}

export function validateDisplayPrefs(raw: unknown): {
  theme: "dark" | "day" | "system";
  density: DisplayDensity;
} {
  const rec = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const rawTheme = typeof rec.theme === "string" ? rec.theme : "";
  const theme = rawTheme === "dark" || rawTheme === "day" || rawTheme === "system" ? rawTheme : "dark";
  const density: DisplayDensity = rec.density === "compact" ? "compact" : "comfortable";
  return { theme, density };
}
