export const WORKSPACE_TABS = [
  "overview",
  "board",
  "timeline",
  "docs",
  "activity",
  "submission",
] as const;

export type WorkspaceTab = (typeof WORKSPACE_TABS)[number];

export const WORKSPACE_TAB_LABELS: Record<WorkspaceTab, string> = {
  overview: "Overview",
  board: "Board",
  timeline: "Timeline",
  docs: "Docs",
  activity: "Activity",
  submission: "Submission",
};

export type WorkspaceProjectStatus = "active" | "submitted" | "archived";
export type WorkspaceTaskStatus = "todo" | "in_progress" | "done";
export type WorkspaceTaskPriority = "low" | "medium" | "high";
export type WorkspaceDocumentKind =
  | "problem"
  | "solution"
  | "features"
  | "architecture"
  | "team_responsibilities"
  | "decision_log"
  | "custom";

export interface WorkspaceMember {
  userId: string;
  fullName: string;
  username: string;
  avatarUrl: string;
  role: string;
}

export interface WorkspaceTeamSummary {
  id: string;
  name: string;
  ownerId: string;
  members: WorkspaceMember[];
}

export interface WorkspaceTaskCounts {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  blocked: number;
  missingEstimateCount: number;
}

export interface WorkspaceProjectSummary {
  id: string;
  teamId: string | null;
  ownerId: string;
  centralProjectId: string | null;
  blueprintId: string | null;
  blueprintRevision: number | null;
  latestBlueprintRevision: number | null;
  validationId: string | null;
  name: string;
  hackathonName: string | null;
  submissionDeadline: string | null;
  timezone: string;
  status: WorkspaceProjectStatus;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
  counts: WorkspaceTaskCounts;
  overdueCount: number;
  nextMilestone: { title: string; dueDate: string | null } | null;
  members: WorkspaceMember[];
}

export interface WorkspaceTask {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: WorkspaceTaskStatus;
  priority: WorkspaceTaskPriority;
  assigneeId: string | null;
  dueDate: string | null;
  estimateHours: number | null;
  labels: string[];
  isBlocked: boolean;
  blockedReason: string | null;
  phase: string | null;
  source: "blueprint" | "manual";
  blueprintRef: string | null;
  position: number;
  createdBy: string;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface WorkspaceTaskSubtask {
  id: string;
  taskId: string;
  projectId: string;
  title: string;
  done: boolean;
  position: number;
}

export interface WorkspaceTaskComment {
  id: string;
  taskId: string;
  projectId: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export interface WorkspaceMilestone {
  id: string;
  projectId: string;
  title: string;
  dueDate: string | null;
  phase: string | null;
  sort: number;
  isCompleted: boolean;
  createdAt: string;
}

export interface WorkspaceDocument {
  id: string;
  projectId: string;
  kind: WorkspaceDocumentKind;
  title: string;
  content: string;
  sourceBlueprintSection: string | null;
  linkedTaskIds: string[];
  updatedBy: string;
  updatedAt: string;
}

export interface WorkspaceDocumentVersion {
  id: string;
  documentId: string;
  projectId: string;
  content: string;
  savedBy: string;
  savedAt: string;
}

export interface WorkspaceCheckin {
  id: string;
  projectId: string;
  userId: string;
  checkinDate: string;
  did: string;
  next: string;
  blockers: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceActivityEvent {
  id: string;
  projectId: string;
  actorId: string;
  type: string;
  entityType: string;
  entityId: string | null;
  summary: string;
  createdAt: string;
}

export interface WorkspaceSubmissionItem {
  id: string;
  projectId: string;
  groupName: string;
  title: string;
  required: boolean;
  requiresLink: boolean;
  status: "open" | "ready";
  ownerId: string | null;
  link: string | null;
  note: string;
  linkedDocId: string | null;
  source: string | null;
  sort: number;
}

export interface WorkspaceJudgingCriterion {
  id: string;
  projectId: string;
  criterion: string;
  submissionItemId: string | null;
  linkedDocId: string | null;
}

export interface WorkspaceMemberAvailability {
  projectId: string;
  userId: string;
  hoursAvailable: number;
  projectFocus: string;
  updatedAt: string;
}

export interface ImportableBlueprintSummary {
  id: string;
  projectName: string;
  domain: string;
  revision: number;
  status: string;
  teamSize: string;
  developmentTime: string;
  roleLabels: string[];
  taskCount: number;
  phaseCount: number;
  existingActiveProjectId: string | null;
}

export interface BlueprintSyncDiff {
  currentRevision: number | null;
  latestRevision: number;
  added: {
    blueprintRef: string;
    title: string;
    phase: string;
    priority: WorkspaceTaskPriority;
    dueDate: string | null;
  }[];
  updated: {
    taskId: string;
    blueprintRef: string;
    title: string;
    oldTitle: string;
    phase: string;
    priority: WorkspaceTaskPriority;
    dueDate: string | null;
  }[];
  removed: {
    taskId: string;
    title: string;
    phase: string;
  }[];
}

export interface WorkspaceProjectFullData {
  project: WorkspaceProjectSummary;
  projects: WorkspaceProjectSummary[];
  teams: WorkspaceTeamSummary[];
  members: WorkspaceMember[];
  formerMembers: WorkspaceMember[];
  canEdit: boolean;
  tasks: WorkspaceTask[];
  subtasks: WorkspaceTaskSubtask[];
  comments: WorkspaceTaskComment[];
  milestones: WorkspaceMilestone[];
  documents: WorkspaceDocument[];
  documentVersions: WorkspaceDocumentVersion[];
  checkins: WorkspaceCheckin[];
  activities: WorkspaceActivityEvent[];
  submissionItems: WorkspaceSubmissionItem[];
  judgingCriteria: WorkspaceJudgingCriterion[];
  memberAvailability: WorkspaceMemberAvailability[];
  blueprintStack: string[];
  blueprintDocsBySection: Record<string, string>;
  validatorRisks: { title: string; mitigation: string }[];
  blueprintDiff: BlueprintSyncDiff | null;
  missingTables: string[];
}

export type WorkspaceLoadStatus = "ok" | "setup_missing" | "auth_expired" | "server_error";

export interface WorkspaceSetupHealth {
  tables: { name: string; exists: boolean; rlsEnabled: boolean }[];
  functions: { name: string; exists: boolean }[];
  missingTables: string[];
  missingFunctions: string[];
}

export interface WorkspaceHubData {
  status: WorkspaceLoadStatus;
  errorDetails: string | null;
  projects: WorkspaceProjectSummary[];
  blueprints: ImportableBlueprintSummary[];
  teams: WorkspaceTeamSummary[];
  missingTables: string[];
  setupHealth: WorkspaceSetupHealth;
  isAdmin: boolean;
}
