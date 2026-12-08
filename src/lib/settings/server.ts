import "server-only";
import { createAdminClient, createContextClient, resolveEnv } from "@supabase/server/core";
import { isMissingTable } from "@/lib/profile/load-profile";
import {
  DEFAULT_AI_PREFERENCES,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_PRIVACY,
  type AiProjectPreferences,
  type DisplayDensity,
  type NotificationSettings,
  type PrivacySettings,
  type UserSettingsData,
} from "./types";

export function getSettingsDbClient() {
  const { data: env, error } = resolveEnv();
  if (error || !env) return null;
  if (process.env.SUPABASE_SECRET_KEY?.trim()) {
    return createAdminClient();
  }
  return createContextClient();
}

export function isMissingSchemaRelation(
  code: string | undefined,
  message: string | undefined
): boolean {
  const msg = (message ?? "").toLowerCase();
  return (
    isMissingTable(code, message) ||
    code === "42703" ||
    code === "PGRST204" ||
    msg.includes("could not find the")
  );
}

function mapNotificationsRow(row: Record<string, unknown> | null): NotificationSettings {
  if (!row) return DEFAULT_NOTIFICATIONS;
  return {
    inApp: row.notify_in_app !== false,
    teamInvites: row.notify_team_invites !== false,
    teamJoinRequests: row.notify_team_join_requests !== false,
    teamNewMembers: row.notify_team_new_members !== false,
    teamUpdates: row.notify_team_updates !== false,
    projectTaskAssigned: row.notify_project_task_assigned !== false,
    projectTaskDeadlines: row.notify_project_task_deadlines !== false,
    projectUpdates: row.notify_project_updates !== false,
    projectMilestones: row.notify_project_milestones !== false,
    hackathonPrep: row.notify_hackathon_prep !== false,
    hackathonDeadlines: row.notify_hackathon_deadlines !== false,
    hackathonSubmissions: row.notify_hackathon_submissions !== false,
  };
}

function mapAiRow(
  settingsRow: Record<string, unknown> | null,
  profileRow: Record<string, unknown> | null
): AiProjectPreferences {
  const toStrArray = (v: unknown) =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

  const domains = toStrArray(settingsRow?.ai_preferred_domains);
  const profileDomains = toStrArray(profileRow?.preferred_domains);
  const techs = toStrArray(settingsRow?.ai_preferred_technologies);
  const profileTechs = toStrArray(profileRow?.preferred_technologies);

  return {
    preferredDomains: domains.length > 0 ? domains : profileDomains,
    preferredTechnologies: techs.length > 0 ? techs : profileTechs,
    defaultDifficulty:
      typeof settingsRow?.ai_default_difficulty === "string" && settingsRow.ai_default_difficulty
        ? settingsRow.ai_default_difficulty
        : DEFAULT_AI_PREFERENCES.defaultDifficulty,
    preferredProjectType:
      typeof settingsRow?.ai_preferred_project_type === "string" &&
      settingsRow.ai_preferred_project_type
        ? settingsRow.ai_preferred_project_type
        : DEFAULT_AI_PREFERENCES.preferredProjectType,
    defaultTeamSize:
      typeof settingsRow?.ai_default_team_size === "string" && settingsRow.ai_default_team_size
        ? settingsRow.ai_default_team_size
        : typeof profileRow?.preferred_team_size === "string" && profileRow.preferred_team_size
          ? profileRow.preferred_team_size
          : DEFAULT_AI_PREFERENCES.defaultTeamSize,
    preferredDuration:
      typeof settingsRow?.ai_preferred_duration === "string" && settingsRow.ai_preferred_duration
        ? settingsRow.ai_preferred_duration
        : DEFAULT_AI_PREFERENCES.preferredDuration,
  };
}

export async function loadUserSettings(userId: string): Promise<UserSettingsData> {
  const client = getSettingsDbClient();
  const missingTables: string[] = [];

  if (!client) {
    return {
      notifications: DEFAULT_NOTIFICATIONS,
      privacy: DEFAULT_PRIVACY,
      aiPreferences: DEFAULT_AI_PREFERENCES,
      theme: "dark",
      density: "comfortable",
      isEmailVerified: false,
      missingTables: ["supabase_env_not_configured"],
    };
  }

  const [settingsRes, profileRes] = await Promise.all([
    client.from("user_settings").select("*").eq("user_id", userId).maybeSingle(),
    client.from("user_profiles").select("*").eq("user_id", userId).maybeSingle(),
  ]);

  if (settingsRes.error && isMissingSchemaRelation(settingsRes.error.code, settingsRes.error.message)) {
    missingTables.push("user_settings");
  }
  if (profileRes.error && isMissingSchemaRelation(profileRes.error.code, profileRes.error.message)) {
    missingTables.push("user_profiles");
  }

  const sRow = (settingsRes.data as Record<string, unknown> | null) ?? null;
  const pRow = (profileRes.data as Record<string, unknown> | null) ?? null;
  const isPublic = pRow ? pRow.is_public !== false : true;

  const privacy: PrivacySettings = {
    isPublic,
    allowDiscovery: isPublic ? (pRow ? pRow.allow_discovery !== false : true) : false,
    showSkills: pRow ? pRow.show_skills !== false : true,
    showAchievements: pRow ? pRow.show_achievements !== false : true,
    showCollaborationAvailability: pRow
      ? pRow.show_collaboration_availability !== false
      : true,
  };

  const density: DisplayDensity =
    sRow?.density === "compact" ? "compact" : "comfortable";
  const themePref: "dark" | "day" | "system" =
    sRow?.theme === "day" || sRow?.theme === "system" ? sRow.theme : "dark";

  return {
    notifications: mapNotificationsRow(sRow),
    privacy,
    aiPreferences: mapAiRow(sRow, pRow),
    theme: themePref,
    density,
    isEmailVerified: Boolean(pRow?.is_email_verified),
    missingTables,
  };
}

export interface PublicBuilderProfile {
  userId: string;
  fullName: string;
  username: string;
  headline: string;
  bio: string;
  location: string;
  avatarUrl: string;
  preferredRoles: string[];
  preferredDomains: string[];
  preferredTechnologies: string[];
  isOpenToCollaboration: boolean | null;
  availability: string | null;
  skills: { name: string; category: string; level: string }[] | null;
  achievements: { hackathonName: string; position: string; year: number }[] | null;
}

export async function loadPublicDiscoveryProfiles(query = "", role = ""): Promise<{
  profiles: PublicBuilderProfile[];
  missingTables: string[];
}> {
  const client = getSettingsDbClient();
  if (!client) return { profiles: [], missingTables: ["supabase_env_not_configured"] };

  const missingTables: string[] = [];
  const res = await client
    .from("user_profiles")
    .select(
      "user_id, full_name, username, headline, bio, location, avatar_url, preferred_roles, preferred_domains, preferred_technologies, is_public, allow_discovery, show_skills, show_achievements, show_collaboration_availability, is_open_to_collaboration, availability"
    )
    .eq("is_public", true)
    .eq("allow_discovery", true)
    .limit(50);

  if (res.error) {
    if (isMissingSchemaRelation(res.error.code, res.error.message)) {
      missingTables.push("user_profiles");
    }
    return { profiles: [], missingTables };
  }

  const rows = Array.isArray(res.data) ? (res.data as Record<string, unknown>[]) : [];
  const userIds = rows.map((r) => String(r.user_id));

  let skillsMap = new Map<string, { name: string; category: string; level: string }[]>();
  let achMap = new Map<string, { hackathonName: string; position: string; year: number }[]>();

  if (userIds.length > 0) {
    const [skillsRes, achRes] = await Promise.all([
      client.from("user_skills").select("user_id, name, category, level").in("user_id", userIds),
      client
        .from("hackathon_achievements")
        .select("user_id, hackathon_name, position, year")
        .in("user_id", userIds),
    ]);
    if (Array.isArray(skillsRes.data)) {
      for (const s of skillsRes.data as Record<string, unknown>[]) {
        const uid = String(s.user_id);
        const list = skillsMap.get(uid) ?? [];
        list.push({
          name: String(s.name ?? ""),
          category: String(s.category ?? "language"),
          level: String(s.level ?? "Intermediate"),
        });
        skillsMap.set(uid, list);
      }
    }
    if (Array.isArray(achRes.data)) {
      for (const a of achRes.data as Record<string, unknown>[]) {
        const uid = String(a.user_id);
        const list = achMap.get(uid) ?? [];
        list.push({
          hackathonName: String(a.hackathon_name ?? ""),
          position: String(a.position ?? ""),
          year: Number(a.year ?? 0),
        });
        achMap.set(uid, list);
      }
    }
  }

  const qLower = query.trim().toLowerCase();
  const rLower = role.trim().toLowerCase();

  const profiles = rows
    .map((r): PublicBuilderProfile => {
      const uid = String(r.user_id);
      const canShowSkills = r.show_skills !== false;
      const canShowAch = r.show_achievements !== false;
      const canShowCollab = r.show_collaboration_availability !== false;

      return {
        userId: uid,
        fullName: String(r.full_name ?? ""),
        username: String(r.username ?? ""),
        headline: String(r.headline ?? ""),
        bio: String(r.bio ?? ""),
        location: String(r.location ?? ""),
        avatarUrl: String(r.avatar_url ?? ""),
        preferredRoles: Array.isArray(r.preferred_roles) ? (r.preferred_roles as string[]) : [],
        preferredDomains: Array.isArray(r.preferred_domains)
          ? (r.preferred_domains as string[])
          : [],
        preferredTechnologies: Array.isArray(r.preferred_technologies)
          ? (r.preferred_technologies as string[])
          : [],
        isOpenToCollaboration: canShowCollab ? Boolean(r.is_open_to_collaboration) : null,
        availability: canShowCollab ? String(r.availability ?? "") : null,
        skills: canShowSkills ? (skillsMap.get(uid) ?? []) : null,
        achievements: canShowAch ? (achMap.get(uid) ?? []) : null,
      };
    })
    .filter((p) => {
      if (rLower && rLower !== "all team roles") {
        const hasRole = p.preferredRoles.some((x) => x.toLowerCase().includes(rLower));
        if (!hasRole) return false;
      }
      if (!qLower) return true;
      const haystack = [
        p.fullName,
        p.username,
        p.headline,
        ...p.preferredRoles,
        ...p.preferredDomains,
        ...p.preferredTechnologies,
        ...(p.skills?.map((s) => s.name) ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(qLower);
    });

  return { profiles, missingTables };
}
