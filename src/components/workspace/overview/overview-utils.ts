"use client";

import * as React from "react";
import { isTaskOverdue } from "@/components/workspace/board/board-utils";
import type {
  WorkspaceCheckin,
  WorkspaceMember,
  WorkspaceMemberAvailability,
  WorkspaceMilestone,
  WorkspaceTask,
} from "@/lib/workspace/types";

export type CapacityStatusKind = "on_track" | "at_risk" | "not_enough_data";

export interface OverviewMetrics {
  total: number;
  done: number;
  inProgress: number;
  blocked: number;
  todo: number;
  estimatedWorkLeft: number;
  openTasksWithEstimate: number;
  openTasksMissingEstimate: number;
  totalCapacityHours: number;
  capacityMemberCount: number;
  capacityStatus: CapacityStatusKind;
  capacityExplanation: string;
  overdueTasks: WorkspaceTask[];
  unassignedTasks: WorkspaceTask[];
  missingEstimateTasks: WorkspaceTask[];
  blockedTasks: WorkspaceTask[];
}

export function computeOverviewMetrics(
  tasks: WorkspaceTask[],
  availability: WorkspaceMemberAvailability[]
): OverviewMetrics {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "done").length;
  const blockedTasks = tasks.filter((t) => t.isBlocked && t.status !== "done");
  const blocked = blockedTasks.length;
  const inProgress = tasks.filter((t) => t.status === "in_progress" && !t.isBlocked).length;
  const todo = tasks.filter((t) => t.status === "todo" && !t.isBlocked).length;

  const openTasks = tasks.filter((t) => t.status !== "done");
  const estimatedWorkLeft = openTasks.reduce((sum, t) => sum + (t.estimateHours ?? 0), 0);
  const openTasksWithEstimate = openTasks.filter((t) => t.estimateHours !== null).length;
  const missingEstimateTasks = openTasks.filter((t) => t.estimateHours === null);
  const overdueTasks = openTasks.filter((t) => isTaskOverdue(t));
  const unassignedTasks = openTasks.filter((t) => t.assigneeId === null);

  const capacityMemberCount = availability.length;
  const totalCapacityHours = availability.reduce((sum, a) => sum + a.hoursAvailable, 0);

  let capacityStatus: CapacityStatusKind = "not_enough_data";
  let capacityExplanation =
    "Not enough data: enter both task estimates and team member availability to compare hours (calculated from entered figures, not a prediction).";

  if (capacityMemberCount > 0 && openTasks.length > 0 && openTasksWithEstimate > 0) {
    if (totalCapacityHours >= estimatedWorkLeft) {
      capacityStatus = "on_track";
      capacityExplanation = `On track: ${totalCapacityHours}h team capacity >= ${estimatedWorkLeft}h estimated work left across ${openTasksWithEstimate} estimated open tasks (calculated from entered estimates and availability, not a prediction).`;
    } else {
      const deficit = Number((estimatedWorkLeft - totalCapacityHours).toFixed(1));
      capacityStatus = "at_risk";
      capacityExplanation = `At risk: ${estimatedWorkLeft}h estimated work left exceeds ${totalCapacityHours}h team capacity by ${deficit}h (calculated from entered estimates and availability, not a prediction).`;
    }
  } else if (capacityMemberCount > 0 && openTasks.length === 0) {
    capacityStatus = "on_track";
    capacityExplanation = `On track: 0h open work left against ${totalCapacityHours}h entered availability (calculated from entered estimates and availability, not a prediction).`;
  }

  return {
    total, done, inProgress, blocked, todo,
    estimatedWorkLeft: Number(estimatedWorkLeft.toFixed(1)),
    openTasksWithEstimate,
    openTasksMissingEstimate: missingEstimateTasks.length,
    totalCapacityHours: Number(totalCapacityHours.toFixed(1)),
    capacityMemberCount,
    capacityStatus,
    capacityExplanation,
    overdueTasks,
    unassignedTasks,
    missingEstimateTasks,
    blockedTasks,
  };
}

export function getNextMilestoneWithCount(milestones: WorkspaceMilestone[], tasks: WorkspaceTask[]) {
  const next = [...milestones]
    .filter((m) => !m.isCompleted)
    .sort((a, b) => (a.dueDate ?? "9999-12-31").localeCompare(b.dueDate ?? "9999-12-31") || a.sort - b.sort)[0];
  if (!next) return null;
  const taskCount = tasks.filter((t) => !next.phase || t.phase === next.phase).length;
  return { milestone: next, taskCount };
}

export function getTodayCheckinsByMember(members: WorkspaceMember[], checkins: WorkspaceCheckin[]) {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();

  return members.map((member) => {
    const latest = checkins.find((c) => {
      if (c.userId !== member.userId) return false;
      const dt = new Date(c.createdAt);
      return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d;
    }) ?? null;
    return { member, latest };
  });
}

export function computeTeamWorkload(members: WorkspaceMember[], tasks: WorkspaceTask[]) {
  const openTasks = tasks.filter((t) => t.status !== "done");
  const rows = members.map((m) => {
    const mine = openTasks.filter((t) => t.assigneeId === m.userId);
    const hours = Number(mine.reduce((sum, t) => sum + (t.estimateHours ?? 0), 0).toFixed(1));
    return { member: m, openCount: mine.length, estimatedHours: hours };
  });
  const maxHours = Math.max(...rows.map((r) => r.estimatedHours), 0);
  const maxTasks = Math.max(...rows.map((r) => r.openCount), 1);
  return { rows, maxHours, maxTasks };
}

/** Counts up from 0 to target once on mount (450ms), skipping animation under prefers-reduced-motion. */
export function useCountUp(target: number, durationMs = 450): number {
  const [val, setVal] = React.useState(0);
  const hasRunRef = React.useRef(false);

  React.useEffect(() => {
    if (hasRunRef.current) { setVal(target); return; }
    hasRunRef.current = true;
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced || target === 0) { setVal(target); return; }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Number((target * eased).toFixed(Number.isInteger(target) ? 0 : 1)));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setVal(target);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);

  return val;
}

/** Returns a temporary flash class key when a live value changes after mount. */
export function useLiveFlash(value: number | string): boolean {
  const prevRef = React.useRef(value);
  const [flash, setFlash] = React.useState(false);

  React.useEffect(() => {
    if (prevRef.current !== value) {
      prevRef.current = value;
      setFlash(true);
      const id = setTimeout(() => setFlash(false), 1200);
      return () => clearTimeout(id);
    }
  }, [value]);

  return flash;
}
