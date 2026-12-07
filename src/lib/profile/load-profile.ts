import "server-only";
import { createAdminClient, createContextClient, resolveEnv } from "@supabase/server/core";
import type { AuthenticatedUser } from "@/lib/auth/authenticated";
import { computeHackathonStats } from "./stats";
import type {
  HackathonAchievement,
  HackathonParticipation,
  HackathonPreparation,
  ProfilePageData,
  UserProfileRecord,
  UserSkill,
} from "./types";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function getProfileDbClient() {
  const { data: env, error } = resolveEnv();
  if (error || !env) return null;
  if (process.env.SUPABASE_SECRET_KEY?.trim()) {
    return createAdminClient();
  }
  return createContextClient();
}

export function isMissingTable(code: string | undefined, message: string | undefined): boolean {
  const msg = (message ?? "").toLowerCase();
  return code === "42P01" || code === "PGRST205" || msg.includes("could not find the table");
}

function defaultProfile(user: AuthenticatedUser): UserProfileRecord {
  return {
    userId: user.id,
    fullName: user.fullName || user.email.split("@")[0] || "",
    username: "",
    email: user.email,
    isEmailVerified: false,
    headline: "",
    bio: "",
    location: "",
    avatarUrl: "",
    portfolioUrl: "",
    githubUrl: "",
    linkedinUrl: "",
    isPublic: true,
    isOpenToCollaboration: true,
    experienceLevel: "",
    previousProjects: "",
    previousHackathons: "",
    relevantAchievements: "",
    college: "",
    degree: "",
    graduationYear: "",
    preferredRoles: [],
    preferredTeamSize: "",
    preferredTechnologies: [],
    preferredDomains: [],
    availability: "",
  };
}

export async function loadProfilePageData(user: AuthenticatedUser): Promise<ProfilePageData> {
  const client = getProfileDbClient();
  const baseProfile = defaultProfile(user);
  const missingTables: string[] = [];

  if (!client) {
    return {
      profile: baseProfile,
      skills: [],
      interests: [],
      participations: [],
      achievements: [],
      preparations: [],
      activity: {
        projectsCreated: 0,
        teamsJoined: 0,
        tasksCompleted: 0,
        hackathonsParticipated: 0,
        achievementsEarned: 0,
      },
      missingTables: ["supabase_env_not_configured"],
    };
  }

  const [profileRes, skillsRes, interestsRes, partRes, achRes, prepRes] = await Promise.all([
    client.from("user_profiles").select("*").eq("user_id", user.id).maybeSingle(),
    client
      .from("user_skills")
      .select("id, name, category, level")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
    client
      .from("user_interests")
      .select("domain")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
    client
      .from("hackathon_participations")
      .select("*")
      .eq("user_id", user.id)
      .order("year", { ascending: false }),
    client
      .from("hackathon_achievements")
      .select("*")
      .eq("user_id", user.id)
      .order("year", { ascending: false }),
    client
      .from("hackathon_preparations")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const checkMissing = (
    name: string,
    err: { code?: string; message?: string } | null
  ) => {
    if (err && isMissingTable(err.code, err.message)) {
      missingTables.push(name);
    }
  };

  checkMissing("user_profiles", profileRes.error);
  checkMissing("user_skills", skillsRes.error);
  checkMissing("user_interests", interestsRes.error);
  checkMissing("hackathon_participations", partRes.error);
  checkMissing("hackathon_achievements", achRes.error);
  checkMissing("hackathon_preparations", prepRes.error);

  const row = profileRes.data as Record<string, unknown> | null;
  const profile: UserProfileRecord = row
    ? {
        userId: user.id,
        fullName: String(row.full_name ?? baseProfile.fullName),
        username: String(row.username ?? ""),
        email: String(row.email ?? baseProfile.email),
        isEmailVerified: Boolean(row.is_email_verified),
        headline: String(row.headline ?? ""),
        bio: String(row.bio ?? ""),
        location: String(row.location ?? ""),
        avatarUrl: String(row.avatar_url ?? ""),
        portfolioUrl: String(row.portfolio_url ?? ""),
        githubUrl: String(row.github_url ?? ""),
        linkedinUrl: String(row.linkedin_url ?? ""),
        isPublic: row.is_public !== false,
        isOpenToCollaboration: row.is_open_to_collaboration !== false,
        experienceLevel: String(row.experience_level ?? ""),
        previousProjects: String(row.previous_projects ?? ""),
        previousHackathons: String(row.previous_hackathons ?? ""),
        relevantAchievements: String(row.relevant_achievements ?? ""),
        college: String(row.college ?? ""),
        degree: String(row.degree ?? ""),
        graduationYear: String(row.graduation_year ?? ""),
        preferredRoles: Array.isArray(row.preferred_roles) ? row.preferred_roles.map(String) : [],
        preferredTeamSize: String(row.preferred_team_size ?? ""),
        preferredTechnologies: Array.isArray(row.preferred_technologies)
          ? row.preferred_technologies.map(String)
          : [],
        preferredDomains: Array.isArray(row.preferred_domains)
          ? row.preferred_domains.map(String)
          : [],
        availability: String(row.availability ?? ""),
      }
    : baseProfile;

  const skills: UserSkill[] = Array.isArray(skillsRes.data)
    ? skillsRes.data.map((s) => ({
        id: String(s.id),
        name: String(s.name),
        category: (s.category as UserSkill["category"]) ?? "language",
        level: (s.level as UserSkill["level"]) ?? "Intermediate",
      }))
    : [];

  const interests: string[] = Array.isArray(interestsRes.data)
    ? interestsRes.data.map((i) => String(i.domain))
    : [];

  const participations: HackathonParticipation[] = Array.isArray(partRes.data)
    ? partRes.data.map((p) => ({
        id: String(p.id),
        hackathonName: String(p.hackathon_name ?? ""),
        organizer: String(p.organizer ?? ""),
        year: Number(p.year ?? new Date().getFullYear()),
        mode: (p.mode as HackathonParticipation["mode"]) ?? "Online",
        domain: String(p.domain ?? ""),
        teamName: String(p.team_name ?? ""),
        participationStatus: String(p.participation_status ?? "Completed"),
        projectName: String(p.project_name ?? ""),
        achievement: String(p.achievement ?? "Participated without an award"),
      }))
    : [];

  const achievements: HackathonAchievement[] = Array.isArray(achRes.data)
    ? achRes.data.map((a) => ({
        id: String(a.id),
        hackathonName: String(a.hackathon_name ?? ""),
        position: (a.position as HackathonAchievement["position"]) ?? "Participated without an award",
        year: Number(a.year ?? new Date().getFullYear()),
        projectName: String(a.project_name ?? ""),
        description: String(a.description ?? ""),
        proofUrl: String(a.proof_url ?? ""),
      }))
    : [];

  const preparations: HackathonPreparation[] = Array.isArray(prepRes.data)
    ? prepRes.data.map((pr) => ({
        id: String(pr.id),
        hackathonName: String(pr.hackathon_name ?? ""),
        organizer: String(pr.organizer ?? ""),
        eventDate: String(pr.event_date ?? ""),
        domain: String(pr.domain ?? ""),
        preparationStatus: (pr.preparation_status as HackathonPreparation["preparationStatus"]) ?? "Researching",
        teamStatus: String(pr.team_status ?? ""),
        projectIdeaStatus: String(pr.project_idea_status ?? ""),
        officialUrl: String(pr.official_url ?? ""),
        workspaceProjectId: String(pr.workspace_project_id ?? ""),
      }))
    : [];

  let projectsCreated = 0;
  let teamsJoined = 0;
  let tasksCompleted = 0;

  if (UUID_REGEX.test(user.id)) {
    const [projCountRes, teamCountRes, taskCountRes] = await Promise.all([
      client.from("projects").select("id", { count: "exact", head: true }).eq("owner_id", user.id),
      client.from("team_members").select("team_id", { count: "exact", head: true }).eq("user_id", user.id),
      client
        .from("tasks")
        .select("id", { count: "exact", head: true })
        .eq("assignee_id", user.id)
        .eq("status", "completed"),
    ]);

    if (!projCountRes.error) projectsCreated = projCountRes.count ?? 0;
    if (!teamCountRes.error) teamsJoined = teamCountRes.count ?? 0;
    if (!taskCountRes.error) tasksCompleted = taskCountRes.count ?? 0;
  }

  const stats = computeHackathonStats(participations, achievements, preparations);

  return {
    profile,
    skills,
    interests,
    participations,
    achievements,
    preparations,
    activity: {
      projectsCreated,
      teamsJoined,
      tasksCompleted,
      hackathonsParticipated: stats.participatedCount,
      achievementsEarned: stats.awardsCount,
    },
    missingTables,
  };
}
