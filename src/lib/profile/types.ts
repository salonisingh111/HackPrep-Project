export type SkillCategory = "language" | "framework" | "tool";
export type SkillLevel = "Beginner" | "Intermediate" | "Advanced";
export type HackathonMode = "Online" | "Offline" | "Hybrid";

export type AchievementPosition =
  | "1st Place"
  | "2nd Place"
  | "3rd Place"
  | "Finalist"
  | "Special Award"
  | "Other Recognition"
  | "Participated without an award";

export type PreparationStatus =
  | "Researching"
  | "Idea Selection"
  | "Team Formation"
  | "Project Development"
  | "Final Preparation";

export type HackathonRecordType = "participation" | "achievement" | "preparation";

export interface UserProfileRecord {
  userId: string;
  fullName: string;
  username: string;
  email: string;
  isEmailVerified: boolean;
  headline: string;
  bio: string;
  location: string;
  avatarUrl: string;
  portfolioUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  isPublic: boolean;
  isOpenToCollaboration: boolean;
  experienceLevel: string;
  previousProjects: string;
  previousHackathons: string;
  relevantAchievements: string;
  college: string;
  degree: string;
  graduationYear: string;
  preferredRoles: string[];
  preferredTeamSize: string;
  preferredTechnologies: string[];
  preferredDomains: string[];
  availability: string;
}

export interface UserSkill {
  id: string;
  name: string;
  category: SkillCategory;
  level: SkillLevel;
}

export interface HackathonParticipation {
  id: string;
  hackathonName: string;
  organizer: string;
  year: number;
  mode: HackathonMode;
  domain: string;
  teamName: string;
  participationStatus: string;
  projectName: string;
  achievement: string;
}

export interface HackathonAchievement {
  id: string;
  hackathonName: string;
  position: AchievementPosition;
  year: number;
  projectName: string;
  description: string;
  proofUrl: string;
}

export interface HackathonPreparation {
  id: string;
  hackathonName: string;
  organizer: string;
  eventDate: string;
  domain: string;
  preparationStatus: PreparationStatus;
  teamStatus: string;
  projectIdeaStatus: string;
  officialUrl: string;
  workspaceProjectId: string;
}

export interface HackathonJourneyStats {
  participatedCount: number;
  wonCount: number;
  awardsCount: number;
  preparingCount: number;
}

export interface ProfileActivitySummary {
  projectsCreated: number;
  teamsJoined: number;
  tasksCompleted: number;
  hackathonsParticipated: number;
  achievementsEarned: number;
}

export interface ProfilePageData {
  profile: UserProfileRecord;
  skills: UserSkill[];
  interests: string[];
  participations: HackathonParticipation[];
  achievements: HackathonAchievement[];
  preparations: HackathonPreparation[];
  activity: ProfileActivitySummary;
  missingTables: string[];
}
