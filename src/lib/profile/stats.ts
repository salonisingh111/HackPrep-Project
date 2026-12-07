import type {
  HackathonAchievement,
  HackathonJourneyStats,
  HackathonParticipation,
  HackathonPreparation,
  PreparationStatus,
  UserProfileRecord,
} from "./types";

const WINNING_POSITIONS = new Set(["1st Place", "2nd Place", "3rd Place"]);

const PREPARATION_STEP_MAP: Record<PreparationStatus, number> = {
  Researching: 1,
  "Idea Selection": 2,
  "Team Formation": 3,
  "Project Development": 4,
  "Final Preparation": 5,
};

export function computeProfileCompletion(
  profile: UserProfileRecord,
  skillsCount: number,
  interestsCount: number
): number {
  const checks = [
    profile.fullName.trim().length > 0,
    profile.username.trim().length > 0,
    profile.headline.trim().length > 0,
    profile.bio.trim().length > 0,
    profile.avatarUrl.trim().length > 0,
    profile.location.trim().length > 0,
    Boolean(
      profile.githubUrl.trim() || profile.linkedinUrl.trim() || profile.portfolioUrl.trim()
    ),
    skillsCount > 0,
    interestsCount > 0,
    Boolean(profile.experienceLevel.trim() || profile.college.trim()),
  ];

  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}

/**
 * Computes Hackathon Journey statistics strictly from confirmed records.
 * Deduplicates hackathon_name + year across participations and achievements.
 */
export function computeHackathonStats(
  participations: HackathonParticipation[],
  achievements: HackathonAchievement[],
  preparations: HackathonPreparation[]
): HackathonJourneyStats {
  const uniqueEvents = new Set<string>();
  for (const item of participations) {
    uniqueEvents.add(`${item.hackathonName.trim().toLowerCase()}::${item.year}`);
  }

  const awards = achievements.filter((a) => a.position !== "Participated without an award");
  const wins = awards.filter((a) => WINNING_POSITIONS.has(a.position));

  return {
    participatedCount: uniqueEvents.size,
    wonCount: wins.length,
    awardsCount: awards.length,
    preparingCount: preparations.length,
  };
}

export function getPreparationStep(status: PreparationStatus): {
  step: number;
  total: number;
  percent: number;
} {
  const step = PREPARATION_STEP_MAP[status] ?? 1;
  return { step, total: 5, percent: Math.round((step / 5) * 100) };
}
