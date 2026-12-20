"use client";

import * as React from "react";
import type {
  WorkspaceMemberAvailability,
  WorkspaceMilestone,
  WorkspaceProjectSummary,
  WorkspaceTask,
} from "@/lib/workspace/types";
import { buildTimelineAxis, buildTimelinePhases, computeTimelineConflicts } from "./timeline/timeline-utils";
import { TimelineMilestonesCard } from "./timeline/TimelineMilestonesCard";
import { TimelineRiskPanel } from "./timeline/TimelineRiskPanel";
import { TimelineTrack } from "./timeline/TimelineTrack";
import { TimelineUnscheduledCard } from "./timeline/TimelineUnscheduledCard";

interface WorkspaceTimelineTabProps {
  project: WorkspaceProjectSummary;
  milestones: WorkspaceMilestone[];
  tasks: WorkspaceTask[];
  memberAvailability: WorkspaceMemberAvailability[];
  canEdit: boolean;
  onToggleMilestone: (id: string, isCompleted: boolean) => Promise<void>;
  onCreateMilestone: (title: string, dueDate: string | null, phase: string | null) => Promise<void>;
  onUpdateMilestone: (id: string, patch: { title?: string; dueDate?: string | null; phase?: string | null; sort?: number }) => Promise<boolean>;
  onDeleteMilestone: (id: string) => Promise<void>;
  onSetTaskDueDate: (taskId: string, dueDate: string) => Promise<boolean>;
}

export function WorkspaceTimelineTab({
  project, milestones, tasks, memberAvailability, canEdit,
  onToggleMilestone, onCreateMilestone, onUpdateMilestone, onDeleteMilestone, onSetTaskDueDate,
}: WorkspaceTimelineTabProps) {
  const [highlightedId, setHighlightedId] = React.useState<string | null>(null);

  const axis = React.useMemo(() => buildTimelineAxis(project, milestones, tasks), [project, milestones, tasks]);
  const rows = React.useMemo(() => buildTimelinePhases(milestones, tasks, axis), [milestones, tasks, axis]);
  const conflicts = React.useMemo(
    () => computeTimelineConflicts(milestones, tasks, memberAvailability, project),
    [milestones, tasks, memberAvailability, project]
  );

  const focusMilestone = (milestoneId?: string) => {
    setHighlightedId(milestoneId ?? milestones[0]?.id ?? null);
    document.getElementById("timeline-milestones")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => setHighlightedId(null), 1600);
  };

  return (
    <div className="space-y-6">
      <TimelineTrack projectId={project.id} axis={axis} rows={rows} hasDeadline={Boolean(project.submissionDeadline)} />

      <TimelineRiskPanel projectId={project.id} conflicts={conflicts} onFocusMilestone={focusMilestone} />

      <div className="grid gap-6 lg:grid-cols-2">
        <TimelineMilestonesCard
          milestones={milestones}
          tasks={tasks}
          canEdit={canEdit}
          highlightedId={highlightedId}
          onToggle={onToggleMilestone}
          onCreate={onCreateMilestone}
          onUpdate={onUpdateMilestone}
          onDelete={onDeleteMilestone}
        />
        <TimelineUnscheduledCard tasks={tasks} canEdit={canEdit} onSetDueDate={onSetTaskDueDate} />
      </div>
    </div>
  );
}
