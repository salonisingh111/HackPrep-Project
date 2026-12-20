import type { WorkspaceTask, WorkspaceTaskPriority, WorkspaceTaskStatus } from "@/lib/workspace/types";

export interface BoardFilters {
  search: string;
  assigneeId: string;
  priority: "all" | WorkspaceTaskPriority;
  label: string;
  phase: string;
  blockedOnly: boolean;
  dueThisWeek: boolean;
  overdueOnly: boolean;
  missingEstimateOnly: boolean;
  view: "board" | "list";
}

export const DEFAULT_BOARD_FILTERS: BoardFilters = {
  search: "",
  assigneeId: "all",
  priority: "all",
  label: "all",
  phase: "all",
  blockedOnly: false,
  dueThisWeek: false,
  overdueOnly: false,
  missingEstimateOnly: false,
  view: "board",
};

export function parseBoardFilters(params: URLSearchParams): BoardFilters {
  const p = params.get("priority");
  const v = params.get("view");
  return {
    search: params.get("q") ?? "",
    assigneeId: params.get("assignee") ?? "all",
    priority: p === "high" || p === "medium" || p === "low" ? p : "all",
    label: params.get("label") ?? "all",
    phase: params.get("phase") ?? "all",
    blockedOnly: params.get("blocked") === "1",
    dueThisWeek: params.get("week") === "1",
    overdueOnly: params.get("overdue") === "1",
    missingEstimateOnly: params.get("missing_est") === "1",
    view: v === "list" ? "list" : "board",
  };
}

export function serializeBoardFilters(filters: BoardFilters, current: URLSearchParams): string {
  const next = new URLSearchParams(current.toString());
  if (filters.search.trim()) next.set("q", filters.search);
  else next.delete("q");
  if (filters.assigneeId !== "all") next.set("assignee", filters.assigneeId);
  else next.delete("assignee");
  if (filters.priority !== "all") next.set("priority", filters.priority);
  else next.delete("priority");
  if (filters.label !== "all") next.set("label", filters.label);
  else next.delete("label");
  if (filters.phase !== "all") next.set("phase", filters.phase);
  else next.delete("phase");
  if (filters.blockedOnly) next.set("blocked", "1");
  else next.delete("blocked");
  if (filters.dueThisWeek) next.set("week", "1");
  else next.delete("week");
  if (filters.overdueOnly) next.set("overdue", "1");
  else next.delete("overdue");
  if (filters.missingEstimateOnly) next.set("missing_est", "1");
  else next.delete("missing_est");
  if (filters.view === "list") next.set("view", "list");
  else next.delete("view");
  return next.toString();
}

export function hasActiveFilters(f: BoardFilters): boolean {
  return Boolean(
    f.search.trim() || f.assigneeId !== "all" || f.priority !== "all" || f.label !== "all" || f.phase !== "all" || f.blockedOnly || f.dueThisWeek || f.overdueOnly || f.missingEstimateOnly
  );
}

function startOfTodayMs(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function isTaskOverdue(task: WorkspaceTask): boolean {
  if (!task.dueDate || task.status === "done") return false;
  const ms = new Date(`${task.dueDate}T00:00:00`).getTime();
  return !Number.isNaN(ms) && ms < startOfTodayMs();
}

export function isTaskDueThisWeek(task: WorkspaceTask): boolean {
  if (!task.dueDate) return false;
  const ms = new Date(`${task.dueDate}T00:00:00`).getTime();
  if (Number.isNaN(ms)) return false;
  const today = startOfTodayMs();
  const weekEnd = today + 7 * 86_400_000;
  return ms >= today && ms <= weekEnd;
}

export function filterWorkspaceTasks(tasks: WorkspaceTask[], filters: BoardFilters): WorkspaceTask[] {
  const q = filters.search.trim().toLowerCase();
  return tasks.filter((t) => {
    if (q && !t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) return false;
    if (filters.assigneeId === "unassigned" && t.assigneeId !== null) return false;
    if (filters.assigneeId !== "all" && filters.assigneeId !== "unassigned" && t.assigneeId !== filters.assigneeId) return false;
    if (filters.priority !== "all" && t.priority !== filters.priority) return false;
    if (filters.label !== "all" && !t.labels.includes(filters.label)) return false;
    if (filters.phase !== "all" && (t.phase ?? "") !== filters.phase) return false;
    if (filters.blockedOnly && !t.isBlocked) return false;
    if (filters.dueThisWeek && !isTaskDueThisWeek(t)) return false;
    if (filters.overdueOnly && !isTaskOverdue(t)) return false;
    if (filters.missingEstimateOnly && (t.status === "done" || t.estimateHours !== null)) return false;
    return true;
  });
}

export function sortTasksByPosition(tasks: WorkspaceTask[]): WorkspaceTask[] {
  return [...tasks].sort((a, b) => a.position - b.position || a.createdAt.localeCompare(b.createdAt));
}

export function sortTasksByDueDate(tasks: WorkspaceTask[]): WorkspaceTask[] {
  return [...tasks].sort((a, b) => {
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return a.position - b.position;
  });
}

/** Computes a fractional midpoint position for smooth reordering inside a column. */
export function computeFractionalPosition(
  columnTasks: WorkspaceTask[],
  insertIndex: number,
  movingTaskId?: string
): number {
  const list = sortTasksByPosition(columnTasks.filter((t) => t.id !== movingTaskId));
  if (list.length === 0) return 1000;
  if (insertIndex <= 0) return list[0].position / 2;
  if (insertIndex >= list.length) return list[list.length - 1].position + 1000;
  const prev = list[insertIndex - 1].position;
  const next = list[insertIndex].position;
  return prev === next ? prev + 0.5 : (prev + next) / 2;
}

export const BOARD_COLUMNS: { status: WorkspaceTaskStatus; label: string }[] = [
  { status: "todo", label: "To Do" },
  { status: "in_progress", label: "In Progress" },
  { status: "done", label: "Completed" },
];
