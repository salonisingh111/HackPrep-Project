"use client";

import * as React from "react";
import { CalendarClock, CheckCircle2, ClipboardCheck, Filter, Lock, RotateCcw } from "lucide-react";
import type { WorkspaceProjectStatus, WorkspaceSubmissionItem } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { getDeadlineDaysLeftLabel } from "./submission-utils";

interface SubmissionReadinessHeaderProps {
  items: WorkspaceSubmissionItem[];
  deadlineIso: string | null;
  projectStatus: WorkspaceProjectStatus;
  submittedAt: string | null;
  isOwner: boolean;
  isSubmissionMode: boolean;
  onToggleSubmissionMode: () => void;
  onOpenFinalReview: () => void;
  onReopen: () => Promise<boolean>;
}

export function SubmissionReadinessHeader({
  items, deadlineIso, projectStatus, submittedAt, isOwner, isSubmissionMode,
  onToggleSubmissionMode, onOpenFinalReview, onReopen,
}: SubmissionReadinessHeaderProps) {
  const requiredItems = React.useMemo(() => [...items.filter((i) => i.required)].sort((a, b) => a.sort - b.sort), [items]);
  const requiredReady = requiredItems.filter((i) => i.status === "ready").length;
  const requiredOpen = requiredItems.length - requiredReady;
  const canOpenReview = requiredItems.length > 0 ? requiredOpen === 0 : items.length > 0;

  const prevOpenRef = React.useRef(requiredOpen);
  const [pulseReviewBtn, setPulseReviewBtn] = React.useState(false);
  const [isReopening, setIsReopening] = React.useState(false);

  React.useEffect(() => {
    if (prevOpenRef.current > 0 && requiredOpen === 0 && requiredItems.length > 0) {
      setPulseReviewBtn(true);
      const t = setTimeout(() => setPulseReviewBtn(false), 700);
      prevOpenRef.current = requiredOpen;
      return () => clearTimeout(t);
    }
    prevOpenRef.current = requiredOpen;
  }, [requiredOpen, requiredItems.length]);

  return (
    <section className="space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="hp-count-fade text-lg font-bold text-text-main">
              {requiredReady} of {requiredItems.length} required items ready
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-xs font-medium text-text-secondary">
              <CalendarClock className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
              {getDeadlineDaysLeftLabel(deadlineIso)}
            </span>
          </div>
          <p className="text-xs text-text-secondary">
            {requiredOpen === 0
              ? "All required checklist items are ready for final review."
              : `${requiredOpen} required item${requiredOpen === 1 ? "" : "s"} still open before Final review.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={isSubmissionMode}
            onClick={onToggleSubmissionMode}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${isSubmissionMode ? "border-accent-primary bg-accent-soft text-accent-primary" : "border-border-main bg-bg-secondary text-text-main hover:border-accent-primary/40"}`}
          >
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            Submission mode {isSubmissionMode ? "ON" : "OFF"}
          </button>

          <span title={canOpenReview ? "Open final review summary" : `${requiredOpen} required item(s) still open`}>
            <Button
              type="button"
              size="sm"
              disabled={!canOpenReview}
              onClick={onOpenFinalReview}
              className={pulseReviewBtn ? "hp-pulse-once" : undefined}
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" /> Final review
            </Button>
          </span>
        </div>
      </div>

      {requiredItems.length > 0 && (
        <div aria-label="Required items readiness segments" className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${requiredItems.length}, minmax(0, 1fr))` }}>
          {requiredItems.map((item, idx) => (
            <div
              key={item.id}
              title={`${item.title}: ${item.status === "ready" ? "Ready" : "Open"}`}
              style={{ animationDelay: `${idx * 100}ms` }}
              className={`hp-seg-grow h-2.5 rounded-full transition-colors ${item.status === "ready" ? "bg-accent-primary" : "bg-border-main"}`}
            />
          ))}
        </div>
      )}

      {projectStatus === "submitted" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent-primary/35 bg-accent-soft/30 px-4 py-3 text-xs">
          <div className="flex items-start gap-2 text-text-main">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Checklist locked &amp; marked submitted {submittedAt ? `on ${new Date(submittedAt).toLocaleString()}` : ""}
              </p>
              <p className="text-text-secondary">
                HackPrep prepares your package only — submit links &amp; files directly on the hackathon platform.
              </p>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={!isOwner || isReopening}
            title={isOwner ? "Reopen checklist for edits" : "Owner only"}
            onClick={async () => { setIsReopening(true); await onReopen(); setIsReopening(false); }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> {isReopening ? "Reopening..." : "Reopen"}
          </Button>
        </div>
      )}
      {projectStatus !== "submitted" && requiredOpen === 0 && requiredItems.length > 0 && (
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-primary">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Every required item is checked off. Run Final review to export or mark submitted.
        </p>
      )}
    </section>
  );
}
