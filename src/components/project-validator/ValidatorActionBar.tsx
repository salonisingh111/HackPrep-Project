"use client";

import { ArrowRight, BookmarkCheck, Loader2, RefreshCw } from "lucide-react";
import type { ValidationStatus } from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ValidatorActionBarProps {
  status: ValidationStatus;
  hasDraftChanges: boolean;
  isSavingReport: boolean;
  isRevalidating: boolean;
  isPulsing: boolean;
  onSaveReport: () => void;
  onRevalidate: () => void;
  onContinueClick: () => void;
}

export function ValidatorActionBar({
  status,
  hasDraftChanges,
  isSavingReport,
  isRevalidating,
  isPulsing,
  onSaveReport,
  onRevalidate,
  onContinueClick,
}: ValidatorActionBarProps) {
  return (
    <footer className="flex flex-col justify-between gap-3 rounded-2xl border border-border-main bg-bg-card px-6 py-4 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
      <p className="text-xs text-text-secondary">
        AI guidance, not verified fact.{" "}
        {hasDraftChanges ? "Draft has unvalidated edits." : "All draft edits validated."}
      </p>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <Button
          type="button"
          variant="secondary"
          disabled={isSavingReport}
          onClick={onSaveReport}
          className="active:scale-[0.97]"
        >
          {isSavingReport ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Saving...
            </>
          ) : (
            <>
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />{" "}
              {status === "saved" ? "Report Saved" : "Save report"}
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="secondary"
          disabled={isRevalidating || !hasDraftChanges}
          onClick={onRevalidate}
          className="active:scale-[0.97]"
        >
          {isRevalidating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Revalidating...
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> Revalidate
            </>
          )}
        </Button>

        <Button
          type="button"
          onClick={onContinueClick}
          className={cn("active:scale-[0.97]", isPulsing && "hp-pulse-ring")}
        >
          Continue to Technical Blueprint
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </footer>
  );
}
