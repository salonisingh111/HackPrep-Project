"use client";

import { Clock, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { type OverviewMetrics, useCountUp, useLiveFlash } from "./overview-utils";

interface OverviewProgressCardProps {
  metrics: OverviewMetrics;
  myHours: number | null;
  onOpenAvailability: () => void;
}

export function OverviewProgressCard({ metrics, myHours, onOpenAvailability }: OverviewProgressCardProps) {
  const doneCount = useCountUp(metrics.done, 450);
  const workLeft = useCountUp(metrics.estimatedWorkLeft, 500);
  const capHours = useCountUp(metrics.totalCapacityHours, 500);
  const flashDone = useLiveFlash(metrics.done);
  const flashWork = useLiveFlash(metrics.estimatedWorkLeft);

  const total = Math.max(metrics.total, 1);
  const segments = [
    { label: "Done", count: metrics.done, color: "bg-accent-primary", delay: "0ms" },
    { label: "In progress", count: metrics.inProgress, color: "bg-amber-500", delay: "120ms" },
    { label: "Blocked", count: metrics.blocked, color: "bg-rose-500", delay: "240ms" },
    { label: "To do", count: metrics.todo, color: "bg-border-main", delay: "360ms" },
  ];

  const statusMeta =
    metrics.capacityStatus === "on_track"
      ? { label: "On track", cls: "border-accent-primary/40 bg-accent-soft text-accent-primary", Icon: CheckCircle2 }
      : metrics.capacityStatus === "at_risk"
        ? { label: "At risk", cls: "border-warning-border bg-warning-bg text-warning-text", Icon: AlertTriangle }
        : { label: "Not enough data", cls: "border-border-main bg-bg-secondary text-text-secondary", Icon: Info };

  return (
    <section className="hp-overview-card hp-fade-up rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] lg:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-text-main">Project Progress &amp; Capacity</h2>
          <p className={cn("mt-1 inline-block px-1 text-2xl font-bold text-text-main", flashDone && "hp-live-flash")}>
            {doneCount} of {metrics.total} tasks done
          </p>
        </div>

        <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold", statusMeta.cls)}>
          <statusMeta.Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {statusMeta.label}
        </span>
      </div>

      <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-bg-secondary" role="img" aria-label={`Task breakdown: ${metrics.done} done, ${metrics.inProgress} in progress, ${metrics.blocked} blocked, ${metrics.todo} to do`}>
        {metrics.total > 0 && segments.map((s) =>
          s.count > 0 ? (
            <div
              key={s.label}
              style={{ width: `${(s.count / total) * 100}%`, animationDelay: s.delay }}
              className={cn("hp-bar-grow h-full", s.color)}
              title={`${s.label}: ${s.count}`}
            />
          ) : null
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-4 text-xs text-text-secondary">
        {segments.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-1.5">
            <span className={cn("h-2.5 w-2.5 rounded-full", s.color)} aria-hidden="true" />
            {s.label}: <strong className="text-text-main">{s.count}</strong>
          </span>
        ))}
      </div>

      <div className="mt-5 grid gap-3 border-t border-border-main pt-4 text-xs sm:grid-cols-2">
        <div className={cn("rounded-xl border border-border-main bg-bg-secondary/60 p-3.5", flashWork && "hp-live-flash")}>
          <p className="text-text-secondary">Estimated work left</p>
          <p className="mt-1 text-lg font-bold text-text-main">{workLeft}h</p>
          <p className="text-[11px] text-text-muted">
            From {metrics.openTasksWithEstimate} estimated open tasks ({metrics.openTasksMissingEstimate} missing estimates)
          </p>
        </div>

        <div className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-text-secondary">Team capacity until deadline</p>
            <button type="button" onClick={onOpenAvailability} className="inline-flex min-h-[28px] items-center gap-1 font-semibold text-accent-primary hover:underline">
              <Clock className="h-3 w-3" aria-hidden="true" /> {myHours !== null ? `My hours: ${myHours}h` : "Set my availability"}
            </button>
          </div>
          <p className="mt-1 text-lg font-bold text-text-main">
            {metrics.capacityMemberCount > 0 ? `${capHours}h` : "Capacity not set"}
          </p>
          <p className="text-[11px] text-text-muted">
            {metrics.capacityMemberCount > 0 ? `Entered by ${metrics.capacityMemberCount} member(s)` : "No team availability entered yet"}
          </p>
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-text-secondary">{metrics.capacityExplanation}</p>
    </section>
  );
}
