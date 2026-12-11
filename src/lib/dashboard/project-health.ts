import type { ProjectAttentionItem, ProjectStatus } from "./types";

export interface RawProjectRow {
  id: string;
  title: string;
  status: ProjectStatus;
  deadline: string | null;
}

export interface RawWorkspaceRow {
  id: string;
  project_id: string | null;
}

export interface RawWorkspaceTaskRow {
  id: string;
  workspace_id: string;
  title: string;
  status: string;
  due_at: string | null;
}

export interface RawWorkspaceMilestoneRow {
  id: string;
  workspace_id: string;
  title: string;
  is_completed: boolean;
  target_date: string | null;
}

function formatDateShort(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function buildDetailSummary(params: {
  overdueTasks: RawWorkspaceTaskRow[];
  blockedTasks: RawWorkspaceTaskRow[];
  overdueMilestones: RawWorkspaceMilestoneRow[];
  incompleteMilestones: RawWorkspaceMilestoneRow[];
  projectDeadline: string | null;
  isDeadlineOverdue: boolean;
}): string {
  const {
    overdueTasks,
    blockedTasks,
    overdueMilestones,
    incompleteMilestones,
    projectDeadline,
    isDeadlineOverdue,
  } = params;

  if (overdueTasks.length > 0) {
    const earliest = [...overdueTasks].sort(
      (a, b) => new Date(a.due_at ?? "").getTime() - new Date(b.due_at ?? "").getTime()
    )[0];
    return `Overdue task: ${earliest.title}${earliest.due_at ? ` (due ${formatDateShort(earliest.due_at)})` : ""}`;
  }

  if (blockedTasks.length > 0) {
    return `Blocked task: ${blockedTasks[0].title}`;
  }

  if (overdueMilestones.length > 0) {
    const earliest = [...overdueMilestones].sort(
      (a, b) => new Date(a.target_date ?? "").getTime() - new Date(b.target_date ?? "").getTime()
    )[0];
    return `Overdue milestone: ${earliest.title}${earliest.target_date ? ` (target ${formatDateShort(earliest.target_date)})` : ""}`;
  }

  if (incompleteMilestones.length > 0) {
    const nextMs = incompleteMilestones[0];
    return `Incomplete milestone: ${nextMs.title}${nextMs.target_date ? ` (target ${formatDateShort(nextMs.target_date)})` : ""}`;
  }

  if (isDeadlineOverdue && projectDeadline) {
    return `Project submission deadline passed (${formatDateShort(projectDeadline)})`;
  }

  return "Check project workspace for pending items.";
}

export function buildProjectHealthItems(params: {
  projects: RawProjectRow[];
  workspaces: RawWorkspaceRow[];
  tasks: RawWorkspaceTaskRow[];
  milestones: RawWorkspaceMilestoneRow[];
  nowMs?: number;
}): { items: ProjectAttentionItem[]; hasActiveProjects: boolean } {
  const nowMs = params.nowMs ?? Date.now();
  const activeProjects = params.projects.filter((project) => project.status !== "Completed");
  const items: ProjectAttentionItem[] = [];

  for (const project of activeProjects) {
    const workspaceIds = new Set(
      params.workspaces.filter((w) => w.project_id === project.id).map((w) => w.id)
    );

    const projectTasks = params.tasks.filter((t) => workspaceIds.has(t.workspace_id));
    const projectMilestones = params.milestones.filter((m) => workspaceIds.has(m.workspace_id));

    const overdueTasks = projectTasks.filter(
      (t) => t.status !== "completed" && t.due_at !== null && new Date(t.due_at).getTime() < nowMs
    );
    const blockedTasks = projectTasks.filter((t) => t.status.toLowerCase() === "blocked");
    const incompleteMilestones = projectMilestones.filter((m) => !m.is_completed);
    const overdueMilestones = incompleteMilestones.filter(
      (m) => m.target_date !== null && new Date(m.target_date).getTime() < nowMs
    );
    const isDeadlineOverdue =
      project.deadline !== null && new Date(project.deadline).getTime() < nowMs;

    const reasons: string[] = [];
    if (overdueTasks.length > 0) {
      reasons.push(`${overdueTasks.length} overdue ${overdueTasks.length === 1 ? "task" : "tasks"}`);
    }
    if (blockedTasks.length > 0) {
      reasons.push(`${blockedTasks.length} blocked ${blockedTasks.length === 1 ? "task" : "tasks"}`);
    }
    if (overdueMilestones.length > 0) {
      reasons.push(
        `${overdueMilestones.length} overdue ${overdueMilestones.length === 1 ? "milestone" : "milestones"}`
      );
    } else if (incompleteMilestones.length > 0) {
      reasons.push(
        `${incompleteMilestones.length} incomplete ${incompleteMilestones.length === 1 ? "milestone" : "milestones"}`
      );
    }
    if (isDeadlineOverdue) {
      reasons.push("Project deadline passed");
    }

    if (reasons.length === 0) continue;

    const isCritical =
      overdueTasks.length > 0 ||
      blockedTasks.length > 0 ||
      overdueMilestones.length > 0 ||
      isDeadlineOverdue;

    items.push({
      projectId: project.id,
      projectName: project.title,
      projectStatus: project.status,
      severity: isCritical ? "critical" : "warning",
      reasons,
      detailSummary: buildDetailSummary({
        overdueTasks,
        blockedTasks,
        overdueMilestones,
        incompleteMilestones,
        projectDeadline: project.deadline,
        isDeadlineOverdue,
      }),
      overdueTasksCount: overdueTasks.length,
      blockedTasksCount: blockedTasks.length,
      incompleteMilestonesCount: incompleteMilestones.length,
      overdueMilestonesCount: overdueMilestones.length,
      workspaceHref: `/project-workspace?projectId=${encodeURIComponent(project.id)}`,
    });
  }

  items.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === "critical" ? -1 : 1;
    const scoreA = a.overdueTasksCount + a.blockedTasksCount + a.overdueMilestonesCount;
    const scoreB = b.overdueTasksCount + b.blockedTasksCount + b.overdueMilestonesCount;
    return scoreB - scoreA;
  });

  return { items, hasActiveProjects: activeProjects.length > 0 };
}
