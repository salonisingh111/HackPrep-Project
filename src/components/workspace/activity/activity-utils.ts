import type {
  WorkspaceActivityEvent,
  WorkspaceCheckin,
  WorkspaceDocument,
  WorkspaceMember,
  WorkspaceMemberAvailability,
  WorkspaceTask,
  WorkspaceTaskComment,
} from "@/lib/workspace/types";

export type ActivityFeedFilter = "all" | "checkins" | "tasks" | "docs";
export type TodayCheckinStatus = "Done" | "Pending" | "Blocker";

export type CombinedFeedItem =
  | {
      kind: "checkin";
      id: string;
      actorId: string;
      createdAt: string;
      updatedAt: string;
      did: string;
      next: string;
      blockers: string | null;
    }
  | {
      kind: "event";
      id: string;
      actorId: string;
      createdAt: string;
      type: string;
      entityType: string;
      entityId: string | null;
      summary: string;
    };

export function getProjectTodayDate(timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone || "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function getTodayCheckinStatus(
  userId: string,
  checkins: WorkspaceCheckin[],
  todayDate: string
): TodayCheckinStatus {
  const today = checkins.find((c) => c.userId === userId && c.checkinDate === todayDate);
  if (!today) return "Pending";
  return today.blockers && today.blockers.trim() ? "Blocker" : "Done";
}

export function getMemberStats(
  userId: string,
  tasks: WorkspaceTask[],
  availability: WorkspaceMemberAvailability[]
): { openTaskCount: number; estimatedHours: number; projectFocus: string } {
  const openTasks = tasks.filter((t) => t.assigneeId === userId && t.status !== "done");
  const estimatedHours = openTasks.reduce((sum, t) => sum + (t.estimateHours ?? 0), 0);
  const avail = availability.find((a) => a.userId === userId);
  return {
    openTaskCount: openTasks.length,
    estimatedHours: Math.round(estimatedHours * 10) / 10,
    projectFocus: avail?.projectFocus ?? "",
  };
}

export function getMemberLastActivityMs(
  userId: string,
  activities: WorkspaceActivityEvent[],
  checkins: WorkspaceCheckin[],
  tasks: WorkspaceTask[],
  documents: WorkspaceDocument[],
  comments: WorkspaceTaskComment[]
): number | null {
  const times: number[] = [];
  const push = (iso: string | null | undefined) => {
    if (!iso) return;
    const ms = new Date(iso).getTime();
    if (!Number.isNaN(ms)) times.push(ms);
  };
  for (const a of activities) if (a.actorId === userId) push(a.createdAt);
  for (const c of checkins) if (c.userId === userId) push(c.updatedAt || c.createdAt);
  for (const t of tasks) if (t.updatedBy === userId || t.createdBy === userId) push(t.updatedAt || t.createdAt);
  for (const d of documents) if (d.updatedBy === userId) push(d.updatedAt);
  for (const c of comments) if (c.authorId === userId) push(c.createdAt);
  return times.length > 0 ? Math.max(...times) : null;
}

export function isMemberInactiveThreeDays(latestMs: number | null, projectCreatedAt: string): boolean {
  const threeDays = 3 * 86_400_000;
  const now = Date.now();
  if (latestMs !== null) return now - latestMs >= threeDays;
  const projMs = new Date(projectCreatedAt).getTime();
  return !Number.isNaN(projMs) && now - projMs >= threeDays;
}

export function buildFeedItems(
  checkins: WorkspaceCheckin[],
  activities: WorkspaceActivityEvent[],
  filter: ActivityFeedFilter
): CombinedFeedItem[] {
  const items: CombinedFeedItem[] = [];
  if (filter === "all" || filter === "checkins") {
    for (const c of checkins) {
      items.push({
        kind: "checkin",
        id: `chk-${c.id}`,
        actorId: c.userId,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
        did: c.did,
        next: c.next,
        blockers: c.blockers,
      });
    }
  }

  for (const a of activities) {
    if (a.type === "checkin_posted") continue;
    if (filter === "checkins") continue;
    if (filter === "tasks" && !a.type.startsWith("task_")) continue;
    if (filter === "docs" && !a.type.startsWith("document_")) continue;
    items.push({
      kind: "event",
      id: `act-${a.id}`,
      actorId: a.actorId,
      createdAt: a.createdAt,
      type: a.type,
      entityType: a.entityType,
      entityId: a.entityId,
      summary: a.summary,
    });
  }

  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getFeedEventHref(projectId: string, entityType: string, entityId: string | null): string | null {
  const base = `/workspace/${encodeURIComponent(projectId)}`;
  if (entityType === "workspace_task" && entityId) return `${base}/board?task=${encodeURIComponent(entityId)}`;
  if (entityType === "document" && entityId) return `${base}/docs?doc=${encodeURIComponent(entityId)}`;
  if (entityType === "submission_item") return `${base}/submission`;
  if (entityType === "workspace_milestone") return `${base}/timeline`;
  return null;
}

export function resolveActorDisplay(
  actorId: string,
  members: WorkspaceMember[],
  formerMembers: WorkspaceMember[]
): { name: string; avatarUrl: string; isFormer: boolean; username: string } {
  const active = members.find((m) => m.userId === actorId);
  if (active) return { name: active.fullName, avatarUrl: active.avatarUrl, isFormer: false, username: active.username };
  const former = formerMembers.find((m) => m.userId === actorId);
  if (former) return { name: former.fullName, avatarUrl: former.avatarUrl, isFormer: true, username: former.username };
  return { name: "Removed teammate", avatarUrl: "", isFormer: true, username: "" };
}

export function memberInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}
