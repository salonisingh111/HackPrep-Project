"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarClock, Clock, Plus, Sparkles } from "lucide-react";
import type {
  BlueprintSyncDiff,
  WorkspaceActivityEvent,
  WorkspaceCheckin,
  WorkspaceJudgingCriterion,
  WorkspaceMember,
  WorkspaceMemberAvailability,
  WorkspaceMilestone,
  WorkspaceProjectSummary,
  WorkspaceSubmissionItem,
  WorkspaceTask,
} from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { AvailabilityModal } from "./overview/AvailabilityModal";
import { computeOverviewMetrics } from "./overview/overview-utils";
import { OverviewAttentionCard } from "./overview/OverviewAttentionCard";
import { OverviewCountdownCard } from "./overview/OverviewCountdownCard";
import { OverviewFeedCards } from "./overview/OverviewFeedCards";
import { OverviewProgressCard } from "./overview/OverviewProgressCard";
import { OverviewWorkloadBlueprint } from "./overview/OverviewWorkloadBlueprint";

interface WorkspaceOverviewTabProps {
  project: WorkspaceProjectSummary;
  currentUserId: string;
  isOwner: boolean;
  members: WorkspaceMember[];
  tasks: WorkspaceTask[];
  milestones: WorkspaceMilestone[];
  checkins: WorkspaceCheckin[];
  activities: WorkspaceActivityEvent[];
  submissionItems: WorkspaceSubmissionItem[];
  memberAvailability: WorkspaceMemberAvailability[];
  blueprintStack: string[];
  blueprintDiff: BlueprintSyncDiff | null;
  judgingCriteria: WorkspaceJudgingCriterion[];
  validatorRisks: { title: string; mitigation: string }[];
  onSetAvailability: (hours: number) => Promise<boolean>;
  onOpenSettings: () => void;
  onOpenSync: () => void;
}

export function WorkspaceOverviewTab(props: WorkspaceOverviewTabProps) {
  const [isAvailOpen, setIsAvailOpen] = React.useState(false);
  const metrics = React.useMemo(
    () => computeOverviewMetrics(props.tasks, props.memberAvailability),
    [props.tasks, props.memberAvailability]
  );
  const myEntry = props.memberAvailability.find((a) => a.userId === props.currentUserId) ?? null;
  const isEmptyProject = props.tasks.length === 0 && props.milestones.length === 0;

  return (
    <div className="space-y-6">
      {isEmptyProject && (
        <section className="hp-fade-up rounded-2xl border border-accent-primary/35 bg-accent-soft/50 p-6 shadow-[var(--shadow-card)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="flex items-center gap-2 text-base font-bold text-text-main">
                <Sparkles className="h-4 w-4 text-accent-primary" aria-hidden="true" /> Get started with {props.project.name}
              </h2>
              <p className="text-xs text-text-secondary">
                Your project workspace is ready. Complete these first three steps to track progress and capacity:
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link href={`/workspace/${encodeURIComponent(props.project.id)}/board`}><Plus className="h-4 w-4" /> Add tasks</Link>
              </Button>
              {props.isOwner && (
                <Button type="button" variant="secondary" size="sm" onClick={props.onOpenSettings}>
                  <CalendarClock className="h-4 w-4" /> Set deadline
                </Button>
              )}
              <Button type="button" variant="secondary" size="sm" onClick={() => setIsAvailOpen(true)}>
                <Clock className="h-4 w-4" /> Set availability
              </Button>
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <OverviewProgressCard metrics={metrics} myHours={myEntry?.hoursAvailable ?? null} onOpenAvailability={() => setIsAvailOpen(true)} />
        <OverviewCountdownCard project={props.project} milestones={props.milestones} tasks={props.tasks} isOwner={props.isOwner} onOpenSettings={props.onOpenSettings} />
      </div>

      <OverviewAttentionCard projectId={props.project.id} metrics={metrics} members={props.members} blueprintDiff={props.blueprintDiff} onOpenSync={props.onOpenSync} />

      <OverviewFeedCards projectId={props.project.id} submissionItems={props.submissionItems} checkins={props.checkins} activities={props.activities} members={props.members} />

      <OverviewWorkloadBlueprint
        project={props.project} members={props.members} tasks={props.tasks} blueprintStack={props.blueprintStack}
        blueprintDiff={props.blueprintDiff} judgingCriteria={props.judgingCriteria} validatorRisks={props.validatorRisks}
        isOwner={props.isOwner} onOpenSync={props.onOpenSync}
      />

      <AvailabilityModal
        isOpen={isAvailOpen}
        currentHours={myEntry?.hoursAvailable ?? null}
        onClose={() => setIsAvailOpen(false)}
        onSave={props.onSetAvailability}
      />
    </div>
  );
}
