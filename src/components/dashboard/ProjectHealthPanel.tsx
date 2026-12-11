"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, Lightbulb } from "lucide-react";
import type { ProjectAttentionItem } from "@/lib/dashboard/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ProjectHealthPanelProps {
  projects: ProjectAttentionItem[];
  hasActiveProjects: boolean;
}

export function ProjectHealthPanel({ projects, hasActiveProjects }: ProjectHealthPanelProps) {
  const [isShowingAll, setIsShowingAll] = React.useState(false);
  const visibleProjects = isShowingAll ? projects : projects.slice(0, 4);

  return (
    <section
      id="project-health"
      aria-labelledby="project-health-heading"
      className="hp-fade-up hp-stagger-4 flex flex-col rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 id="project-health-heading" className="text-lg font-bold text-text-main">
            Project Health &amp; Attention Required
          </h2>
          <p className="text-xs text-text-secondary">
            Overdue tasks, blocked work, and incomplete milestones across your workspaces.
          </p>
        </div>

        {projects.length > 4 && (
          <button
            type="button"
            onClick={() => setIsShowingAll((prev) => !prev)}
            className="min-h-[44px] rounded-lg px-2.5 text-xs font-semibold text-accent-primary transition-colors duration-150 hover:text-accent-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            {isShowingAll ? "Show Less" : "View All"}
          </button>
        )}
      </div>

      {visibleProjects.length > 0 ? (
        <ul className="space-y-3">
          {visibleProjects.map((item) => {
            const isCritical = item.severity === "critical";
            return (
              <li
                key={item.projectId}
                className={cn(
                  "rounded-xl border p-4 transition-all duration-150 hover:-translate-y-0.5",
                  isCritical
                    ? "border-danger-border bg-danger-bg/40 hover:border-danger-text/50"
                    : "border-warning-border bg-warning-bg/40 hover:border-warning-text/50"
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-text-main">{item.projectName}</h3>
                      <span className="rounded-full border border-border-main bg-bg-card px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
                        {item.projectStatus}
                      </span>
                    </div>
                  </div>

                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                      isCritical
                        ? "border-danger-border bg-danger-bg text-danger-text"
                        : "border-warning-border bg-warning-bg text-warning-text"
                    )}
                  >
                    {isCritical ? (
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Clock className="h-3 w-3" aria-hidden="true" />
                    )}
                    {isCritical ? "Attention Required" : "Milestone Pending"}
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {item.reasons.map((reason) => (
                    <span
                      key={reason}
                      className="rounded-md border border-border-main bg-bg-card px-2 py-0.5 text-[11px] font-medium text-text-main"
                    >
                      {reason}
                    </span>
                  ))}
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-text-secondary">
                  {item.detailSummary}
                </p>

                <div className="mt-3 flex justify-end">
                  <Button asChild size="sm" variant="secondary">
                    <Link href={item.workspaceHref}>
                      Open Workspace
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : hasActiveProjects ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border-main bg-bg-secondary/60 px-4 py-8 text-center">
          <CheckCircle2 className="mb-2.5 h-6 w-6 text-accent-primary" aria-hidden="true" />
          <p className="text-sm font-semibold text-text-main">All projects are on track.</p>
          <p className="mt-1 text-xs text-text-muted">Nothing currently requires your attention.</p>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border-main bg-bg-secondary/60 px-4 py-8 text-center">
          <Lightbulb className="mb-2.5 h-6 w-6 text-accent-primary/80" aria-hidden="true" />
          <p className="text-sm font-semibold text-text-main">No active projects yet</p>
          <p className="mt-1 max-w-sm text-xs text-text-muted">
            Start a project in Project Builder to track tasks, milestones, and workspace health here.
          </p>
          <Button asChild size="sm" className="mt-4">
            <Link href="/project-builder/idea-generator">
              Open Project Builder
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      )}
    </section>
  );
}
