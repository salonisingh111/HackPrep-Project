export type ProjectStatus =
  | "Planning"
  | "Team Formation"
  | "Development"
  | "Submission Ready"
  | "Completed";

export type TaskStatus = "todo" | "in_progress" | "completed";
export type TaskPriority = "low" | "medium" | "high";

export interface DashboardSummary {
  activeProjectsCount: number;
  pendingTasksCount: number;
  myTeamsCount: number;
  upcomingDeadlinesCount: number;
}

export interface ProjectMemberBadge {
  id: string;
  name: string;
  initials: string;
}

export interface DashboardProject {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  completedTasks: number;
  totalTasks: number;
  members: ProjectMemberBadge[];
  memberCount: number;
  nextDeadline: string | null;
  workspaceHref: string;
}

export interface DashboardTask {
  id: string;
  title: string;
  projectName: string;
  workspaceHref: string;
  priority: TaskPriority;
  dueAt: string | null;
  status: TaskStatus;
  canUpdate: boolean;
}

export interface DashboardDeadline {
  id: string;
  title: string;
  contextLabel: string;
  dueAt: string;
  urgency: "overdue" | "soon" | "upcoming";
}

export interface DashboardActivity {
  id: string;
  actorName: string;
  actorInitials: string;
  description: string;
  contextLabel: string;
  createdAt: string;
}

export interface DashboardNotification {
  id: string;
  title: string;
  category: string;
  href: string;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardArchiveRecord {
  id: string;
  hackathonName: string;
  organizer: string | null;
  year: number;
  domain: string;
  projectName: string;
}

export interface OnboardingState {
  hasIdeaOrProject: boolean;
  hasTeam: boolean;
  hasActiveDevelopment: boolean;
}

export interface DashboardJourneyState {
  hasSavedIdea: boolean;
  hasValidation: boolean;
  hasBlueprint: boolean;
  hasApprovedBlueprint: boolean;
  hasTeam: boolean;
  hasWorkspaceProject: boolean;
  hasSubmissionReady: boolean;
}

export type ProjectAttentionSeverity = "critical" | "warning";

export interface ProjectAttentionItem {
  projectId: string;
  projectName: string;
  projectStatus: ProjectStatus;
  severity: ProjectAttentionSeverity;
  reasons: string[];
  detailSummary: string;
  overdueTasksCount: number;
  blockedTasksCount: number;
  incompleteMilestonesCount: number;
  overdueMilestonesCount: number;
  workspaceHref: string;
}

export interface DashboardData {
  summary: DashboardSummary;
  projects: DashboardProject[];
  tasks: DashboardTask[];
  deadlines: DashboardDeadline[];
  activities: DashboardActivity[];
  notifications: DashboardNotification[];
  projectHealth: ProjectAttentionItem[];
  hasActiveProjects: boolean;
  archiveRecords: DashboardArchiveRecord[];
  onboarding: OnboardingState;
  journey: DashboardJourneyState;
  missingTables: string[];
  hasSavedIdeas: boolean;
}
