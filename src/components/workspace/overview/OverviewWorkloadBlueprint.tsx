"use client";

import Link from "next/link";
import { GitCompareArrows, Layers, ShieldAlert, Users } from "lucide-react";
import type {
  BlueprintSyncDiff,
  WorkspaceJudgingCriterion,
  WorkspaceMember,
  WorkspaceProjectSummary,
  WorkspaceTask,
} from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { computeTeamWorkload } from "./overview-utils";

interface OverviewWorkloadBlueprintProps {
  project: WorkspaceProjectSummary;
  members: WorkspaceMember[];
  tasks: WorkspaceTask[];
  blueprintStack: string[];
  blueprintDiff: BlueprintSyncDiff | null;
  judgingCriteria: WorkspaceJudgingCriterion[];
  validatorRisks: { title: string; mitigation: string }[];
  isOwner: boolean;
  onOpenSync: () => void;
}

export function OverviewWorkloadBlueprint({
  project, members, tasks, blueprintStack, blueprintDiff, judgingCriteria, validatorRisks, isOwner, onOpenSync,
}: OverviewWorkloadBlueprintProps) {
  const { rows, maxHours, maxTasks } = computeTeamWorkload(members, tasks);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="hp-overview-card hp-fade-up hp-stagger-4 space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-base font-bold text-text-main">
            <Users className="h-4 w-4 text-accent-primary" aria-hidden="true" /> Team Workload
          </h2>
          <Link href="/team-hub" className="text-xs font-semibold text-accent-primary hover:underline">Manage Team</Link>
        </div>
        <div className="space-y-3 text-xs">
          {rows.map((r) => {
            const pct = maxHours > 0 ? Math.round((r.estimatedHours / maxHours) * 100) : Math.round((r.openCount / maxTasks) * 100);
            return (
              <div key={r.member.userId} className="space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-text-main">{r.member.fullName}</span>
                  <span className="text-text-secondary">{r.openCount} open · {r.estimatedHours}h</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-bg-secondary">
                  <div className="hp-bar-grow h-full rounded-full bg-accent-primary" style={{ width: `${Math.max(pct, r.openCount > 0 ? 6 : 0)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="hp-overview-card hp-fade-up hp-stagger-5 space-y-3 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-base font-bold text-text-main">
            <Layers className="h-4 w-4 text-accent-primary" aria-hidden="true" /> Blueprint &amp; Stack
          </h2>
          {project.blueprintId && (
            <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-primary">
              Rev {project.blueprintRevision ?? 1}
            </span>
          )}
        </div>

        {blueprintStack.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {blueprintStack.map((tech) => (
              <span key={tech} className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-xs font-medium text-text-main">{tech}</span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-text-secondary">
            {project.blueprintId ? "No stack items listed in linked blueprint." : "Created manually without a linked Technical Blueprint."}
          </p>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          {project.blueprintId && (
            <Button asChild variant="secondary" size="sm">
              <Link href={`/project-builder/blueprint/${encodeURIComponent(project.blueprintId)}`}>View Blueprint</Link>
            </Button>
          )}
          {blueprintDiff && (
            <Button type="button" variant="secondary" size="sm" onClick={onOpenSync}>
              <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" /> View changes
            </Button>
          )}
          {blueprintDiff && isOwner && (
            <Button type="button" size="sm" onClick={onOpenSync}>Send changes to tasks</Button>
          )}
          {project.validationId && (
            <Button asChild variant="secondary" size="sm">
              <Link href={`/project-builder/validator/${encodeURIComponent(project.validationId)}`}>
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" /> Validator
              </Link>
            </Button>
          )}
        </div>

        {(judgingCriteria.length > 0 || validatorRisks.length > 0) && (
          <div className="space-y-1.5 border-t border-border-main pt-3 text-xs text-text-secondary">
            {judgingCriteria.length > 0 && <p><strong className="text-text-main">Judging criteria:</strong> {judgingCriteria.map((j) => j.criterion).join(" · ")}</p>}
            {validatorRisks.length > 0 && <p><strong className="text-text-main">Top risk:</strong> {validatorRisks[0].title}</p>}
          </div>
        )}
      </section>
    </div>
  );
}
