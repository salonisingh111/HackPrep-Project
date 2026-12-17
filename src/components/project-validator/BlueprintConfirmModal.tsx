"use client";

import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BlueprintConfirmModalProps {
  isOpen: boolean;
  criticalFixCount: number;
  openFixCount: number;
  onReviewFixes: () => void;
  onConfirmContinue: () => void;
}

export function BlueprintConfirmModal({
  isOpen,
  criticalFixCount,
  openFixCount,
  onReviewFixes,
  onConfirmContinue,
}: BlueprintConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="blueprint-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onReviewFixes();
      }}
    >
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-warning-border bg-warning-bg text-warning-text">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 id="blueprint-confirm-title" className="text-base font-bold text-text-main">
              {criticalFixCount > 0
                ? `${criticalFixCount} critical ${criticalFixCount === 1 ? "fix is" : "fixes are"} still open. Continue anyway?`
                : "Unresolved checklist items remain"}
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close confirmation"
            onClick={onReviewFixes}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-text-secondary">
          {criticalFixCount > 0
            ? `Addressing critical blockers reduces scope risk before building your Technical Blueprint (${openFixCount} total open).`
            : `You still have ${openFixCount} open ${openFixCount === 1 ? "item" : "items"} in your checklist.`}
        </p>

        <div className="flex flex-wrap justify-end gap-2.5 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={onReviewFixes}>
            Review fixes
          </Button>
          <Button type="button" size="sm" onClick={onConfirmContinue}>
            Continue anyway
          </Button>
        </div>
      </div>
    </div>
  );
}
