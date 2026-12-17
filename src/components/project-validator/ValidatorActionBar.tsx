"use client";

import * as React from "react";
import { ArrowRight, BookmarkCheck, Loader2, RefreshCw } from "lucide-react";
import type { ValidationStatus } from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ValidatorActionBarProps {
  status: ValidationStatus;
  updatedAt: string;
  draftChangeCount: number;
  isReadOnly?: boolean;
  isSavingReport: boolean;
  isRevalidating: boolean;
  isTransitioning?: boolean;
  isPulsing: boolean;
  continueBtnRef?: React.RefObject<HTMLButtonElement | null>;
  onSaveReport: () => void;
  onRevalidate: () => void;
  onContinueClick: () => void;
}

export function ValidatorActionBar({
  status,
  updatedAt,
  draftChangeCount,
  isReadOnly = false,
  isSavingReport,
  isRevalidating,
  isTransitioning = false,
  isPulsing,
  continueBtnRef,
  onSaveReport,
  onRevalidate,
  onContinueClick,
}: ValidatorActionBarProps) {
  const hasDraftChanges = draftChangeCount > 0;
  const savedTime = new Date(updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <footer className="flex flex-col justify-between gap-3 rounded-2xl border border-border-main bg-bg-card px-6 py-4 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
      <div className="space-y-0.5 text-xs">
        <p className="font-medium text-text-main">
          {hasDraftChanges
            ? `${draftChangeCount} ${draftChangeCount === 1 ? "change" : "changes"} not yet validated`
            : "Report is up to date"}
        </p>
        <p className="text-text-muted">
          AI guidance, not verified fact.
          {status === "saved" ? ` · Saved at ${savedTime}` : ""}
        </p>
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <Button type="button" variant="secondary" disabled={isSavingReport || isReadOnly || isTransitioning} onClick={onSaveReport} className="active:scale-[0.97]">
          {isSavingReport ? (
            <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Saving...</>
          ) : (
            <><BookmarkCheck className="h-4 w-4" aria-hidden="true" /> {status === "saved" ? `Saved at ${savedTime}` : "Save report"}</>
          )}
        </Button>

        <span title={!hasDraftChanges ? "No changes to revalidate yet" : undefined}>
          <Button type="button" variant="secondary" disabled={isRevalidating || !hasDraftChanges || isReadOnly || isTransitioning} onClick={onRevalidate} className="w-full active:scale-[0.97] sm:w-auto">
            {isRevalidating ? (
              <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Revalidating...</>
            ) : (
              <><RefreshCw className="h-4 w-4" aria-hidden="true" /> Revalidate</>
            )}
          </Button>
        </span>

        <Button
          ref={continueBtnRef}
          type="button"
          disabled={isTransitioning}
          onClick={onContinueClick}
          className={cn("active:scale-[0.97]", isPulsing && !isTransitioning && "hp-pulse-ring")}
        >
          {isTransitioning ? (
            <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Opening...</>
          ) : (
            <>Continue to Technical Blueprint <ArrowRight className="h-4 w-4" aria-hidden="true" /></>
          )}
        </Button>
      </div>
    </footer>
  );
}
