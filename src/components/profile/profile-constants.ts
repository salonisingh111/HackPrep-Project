import type {
  AchievementPosition,
  HackathonMode,
  PreparationStatus,
  SkillCategory,
  SkillLevel,
} from "@/lib/profile/types";

export const PRESET_INTERESTS: readonly string[] = [
  "Artificial Intelligence",
  "Machine Learning",
  "Web Development",
  "App Development",
  "Cybersecurity",
  "Blockchain",
  "Cloud Computing",
  "Data Science",
  "IoT",
  "Open Source",
];

export const PRESET_ROLES: readonly string[] = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "UI/UX Designer",
  "AI/ML Developer",
  "Data Analyst",
  "Project Manager",
];

export const TEAM_SIZE_OPTIONS: readonly string[] = [
  "Solo",
  "2 Members",
  "3 Members",
  "4 Members",
  "5+ Members",
];

export const SKILL_CATEGORIES: readonly { value: SkillCategory; label: string }[] = [
  { value: "language", label: "Programming Language" },
  { value: "framework", label: "Framework / Library" },
  { value: "tool", label: "Tool / Database" },
];

export const SKILL_LEVELS: readonly SkillLevel[] = ["Beginner", "Intermediate", "Advanced"];
export const HACKATHON_MODES: readonly HackathonMode[] = ["Online", "Offline", "Hybrid"];

export const ACHIEVEMENT_POSITIONS: readonly AchievementPosition[] = [
  "1st Place",
  "2nd Place",
  "3rd Place",
  "Finalist",
  "Special Award",
  "Other Recognition",
  "Participated without an award",
];

export const PREPARATION_STATUSES: readonly PreparationStatus[] = [
  "Researching",
  "Idea Selection",
  "Team Formation",
  "Project Development",
  "Final Preparation",
];
