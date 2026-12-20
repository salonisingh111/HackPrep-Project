import type {
  WorkspaceMemberAvailability,
  WorkspaceMilestone,
  WorkspaceProjectSummary,
  WorkspaceTask,
} from "@/lib/workspace/types";

export type TimelineScale = "hours" | "days" | "weeks";

export interface TimelineTick {
  label: string;
  percent: number;
}

export interface TimelineAxis {
  scale: TimelineScale;
  startMs: number;
  endMs: number;
  todayPercent: number | null;
  deadlinePercent: number | null;
  ticks: TimelineTick[];
}

export interface TimelinePhaseRow {
  phaseName: string;
  milestone: WorkspaceMilestone | null;
  totalTasks: number;
  doneTasks: number;
  completedPct: number;
  startPercent: number;
  widthPercent: number;
  milestonePercent: number | null;
  startLabel: string;
  endLabel: string;
  lateTaskCount: number;
}

export interface TimelineConflict {
  id: string;
  kind: "blocked" | "after_milestone" | "after_deadline" | "over_capacity";
  message: string;
  milestoneId?: string;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function dateToMidMs(dateIso: string): number {
  return new Date(`${dateIso}T12:00:00`).getTime();
}

export function buildTimelineAxis(
  project: WorkspaceProjectSummary,
  milestones: WorkspaceMilestone[],
  tasks: WorkspaceTask[]
): TimelineAxis {
  const now = Date.now();
  const createdMs = project.createdAt ? new Date(project.createdAt).getTime() : now;
  const startMs = Math.min(now - 3_600_000, Number.isNaN(createdMs) ? now : createdMs);

  const deadlineMsRaw = project.submissionDeadline ? new Date(project.submissionDeadline).getTime() : NaN;
  const maxDateMs = Math.max(
    startMs + 86_400_000 * 7,
    Number.isNaN(deadlineMsRaw) ? 0 : deadlineMsRaw,
    ...milestones.filter((m) => m.dueDate).map((m) => dateToMidMs(m.dueDate!)),
    ...tasks.filter((t) => t.dueDate).map((t) => dateToMidMs(t.dueDate!))
  );
  const endMs = !Number.isNaN(deadlineMsRaw) ? Math.max(deadlineMsRaw, startMs + 3_600_000 * 6) : maxDateMs;
  const spanHours = (endMs - startMs) / 3_600_000;

  const scale: TimelineScale = spanHours <= 56 ? "hours" : spanHours <= 21 * 24 ? "days" : "weeks";
  const stepMs =
    scale === "hours"
      ? Math.max(3_600_000 * 4, (endMs - startMs) / 6)
      : scale === "days"
        ? Math.max(86_400_000, (endMs - startMs) / 7)
        : Math.max(86_400_000 * 7, (endMs - startMs) / 5);

  const ticks: TimelineTick[] = [];
  const totalSpan = Math.max(1, endMs - startMs);
  for (let i = 0; i <= 6; i++) {
    const t = Math.min(endMs, startMs + i * stepMs);
    const d = new Date(t);
    const label =
      scale === "hours"
        ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : d.toLocaleDateString([], { month: "short", day: "numeric" });
    ticks.push({ label, percent: clamp(((t - startMs) / totalSpan) * 100, 0, 100) });
    if (t >= endMs) break;
  }

  const todayPercent = now >= startMs && now <= endMs ? clamp(((now - startMs) / totalSpan) * 100, 0, 100) : null;
  const deadlinePercent = !Number.isNaN(deadlineMsRaw) ? clamp(((deadlineMsRaw - startMs) / totalSpan) * 100, 0, 100) : null;

  return { scale, startMs, endMs, todayPercent, deadlinePercent, ticks };
}

export function buildTimelinePhases(
  milestones: WorkspaceMilestone[],
  tasks: WorkspaceTask[],
  axis: TimelineAxis
): TimelinePhaseRow[] {
  const orderedMilestones = [...milestones].sort((a, b) => a.sort - b.sort || (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"));
  const phaseNames: string[] = [];
  const milestoneByPhase = new Map<string, WorkspaceMilestone>();

  for (const m of orderedMilestones) {
    const pName = (m.phase || m.title).trim();
    if (!phaseNames.includes(pName)) phaseNames.push(pName);
    if (!milestoneByPhase.has(pName)) milestoneByPhase.set(pName, m);
  }
  for (const t of tasks) {
    if (t.phase && !phaseNames.includes(t.phase)) phaseNames.push(t.phase);
  }

  const span = Math.max(1, axis.endMs - axis.startMs);
  return phaseNames.map((phaseName) => {
    const milestone = milestoneByPhase.get(phaseName) ?? null;
    const pTasks = tasks.filter((t) => (t.phase ?? "") === phaseName);
    const doneTasks = pTasks.filter((t) => t.status === "done").length;
    const totalTasks = pTasks.length;
    const completedPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : milestone?.isCompleted ? 100 : 0;

    const taskDatesMs = pTasks.filter((t) => t.dueDate).map((t) => dateToMidMs(t.dueDate!));
    const mMs = milestone?.dueDate ? dateToMidMs(milestone.dueDate) : null;
    const earliest = taskDatesMs.length > 0 ? Math.min(...taskDatesMs) - 86_400_000 : mMs ? mMs - 86_400_000 * 2 : axis.startMs;
    const latest = taskDatesMs.length > 0 ? Math.max(...taskDatesMs) : mMs ?? earliest + 86_400_000 * 2;

    const sPct = clamp(((earliest - axis.startMs) / span) * 100, 0, 92);
    const ePct = clamp(((latest - axis.startMs) / span) * 100, sPct + 8, 100);
    const milestonePercent = mMs !== null ? clamp(((mMs - axis.startMs) / span) * 100, 2, 98) : null;

    const lateTaskCount = milestone?.dueDate
      ? pTasks.filter((t) => t.status !== "done" && t.dueDate && t.dueDate > milestone.dueDate!).length
      : 0;

    return {
      phaseName,
      milestone,
      totalTasks,
      doneTasks,
      completedPct,
      startPercent: sPct,
      widthPercent: Math.max(8, ePct - sPct),
      milestonePercent,
      startLabel: new Date(earliest).toLocaleDateString([], { month: "short", day: "numeric" }),
      endLabel: new Date(latest).toLocaleDateString([], { month: "short", day: "numeric" }),
      lateTaskCount,
    };
  });
}

export function computeTimelineConflicts(
  milestones: WorkspaceMilestone[],
  tasks: WorkspaceTask[],
  availability: WorkspaceMemberAvailability[],
  project: WorkspaceProjectSummary
): TimelineConflict[] {
  const conflicts: TimelineConflict[] = [];
  const openTasks = tasks.filter((t) => t.status !== "done");

  for (const t of openTasks.filter((x) => x.isBlocked)) {
    conflicts.push({
      id: `blk-${t.id}`,
      kind: "blocked",
      message: `Blocked task "${t.title}"${t.phase ? ` (${t.phase})` : ""}: ${t.blockedReason || "Needs resolution"}.`,
    });
  }

  for (const m of milestones.filter((x) => !x.isCompleted && x.dueDate)) {
    const pName = (m.phase || m.title).trim();
    const late = openTasks.filter((t) => (t.phase ?? "") === pName && t.dueDate && t.dueDate > m.dueDate!);
    if (late.length > 0) {
      conflicts.push({
        id: `late-${m.id}`,
        kind: "after_milestone",
        milestoneId: m.id,
        message: `${late.length} open task(s) in "${pName}" have due dates after milestone "${m.title}" (${m.dueDate}).`,
      });
    }
  }

  if (project.submissionDeadline) {
    const deadlineDate = project.submissionDeadline.slice(0, 10);
    const pastDeadline = openTasks.filter((t) => t.dueDate && t.dueDate > deadlineDate);
    if (pastDeadline.length > 0) {
      conflicts.push({
        id: "past-deadline",
        kind: "after_deadline",
        message: `${pastDeadline.length} open task(s) are scheduled after the submission deadline (${deadlineDate}).`,
      });
    }
  }

  if (availability.length > 0) {
    const openEst = Number(openTasks.reduce((s, t) => s + (t.estimateHours ?? 0), 0).toFixed(1));
    const capHours = Number(availability.reduce((s, a) => s + a.hoursAvailable, 0).toFixed(1));
    if (openEst > capHours) {
      const deficit = Number((openEst - capHours).toFixed(1));
      conflicts.push({
        id: "over-capacity",
        kind: "over_capacity",
        message: `Remaining task estimates (${openEst}h) exceed entered team capacity (${capHours}h) by ${deficit}h.`,
      });
    }
  }

  return conflicts;
}
