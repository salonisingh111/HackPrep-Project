"use client";

import { AlertTriangle, Check, CheckCircle2, Lock, Pencil, RefreshCw } from "lucide-react";
import type { BlueprintSectionStatus } from "@/lib/blueprint/types";
import { cn } from "@/lib/utils";

interface SectionHeaderBarProps {
  num: number;
  title: string;
  headingId: string;
  tagText: string;
  status: BlueprintSectionStatus;
  isOutdated?: boolean;
  hasUnverified?: boolean;
  isLocked?: boolean;
  isEditing?: boolean;
  isRegenerating?: boolean;
  isReadOnly?: boolean;
  onMarkReviewed: () => void;
  onToggleEdit?: () => void;
  onRegenerate?: () => void;
}

export function SectionHeaderBar({
  num,
  title,
  headingId,
  tagText,
  status,
  isOutdated = false,
  hasUnverified = false,
  isLocked = false,
  isEditing = false,
  isRegenerating = false,
  isReadOnly = false,
  onMarkReviewed,
  onToggleEdit,
  onRegenerate,
}: SectionHeaderBarProps) {
  const isDone = status === "reviewed" || status === "edited";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-main pb-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent-primary text-xs font-bold text-accent-primary-fg">
          {num}
        </span>
        <h2 id={headingId} className="text-base font-bold text-text-main sm:text-lg">{title}</h2>
        <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
          {tagText}
        </span>

        {isLocked ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-text-muted">
            <Lock className="h-3 w-3" aria-hidden="true" /> Review all sections first
          </span>
        ) : isOutdated ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-warning-border bg-warning-bg px-2.5 py-0.5 text-[11px] font-semibold text-warning-text">
            <AlertTriangle className="h-3 w-3" aria-hidden="true" /> Outdated
          </span>
        ) : hasUnverified ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-warning-border bg-warning-bg px-2.5 py-0.5 text-[11px] font-semibold text-warning-text">
            <AlertTriangle className="h-3 w-3" aria-hidden="true" /> Needs verification
          </span>
        ) : isDone ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> {status === "edited" ? "Edited" : "Reviewed"}
          </span>
        ) : null}
      </div>

      {!isReadOnly && (
        <div className="flex flex-wrap items-center gap-2">
          {!isLocked && (
            <button
              type="button"
              onClick={onMarkReviewed}
              className={cn(
                "inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors duration-150",
                isDone
                  ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                  : "border-border-main bg-bg-secondary text-text-main hover:border-accent-primary"
              )}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {isDone ? "Reviewed" : "Mark as reviewed"}
            </button>
          )}
          {onToggleEdit && (
            <button
              type="button"
              onClick={onToggleEdit}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-border-main bg-bg-secondary px-3 text-xs font-semibold text-text-main hover:border-accent-primary"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              {isEditing ? "Close edit" : "Edit section"}
            </button>
          )}
          {onRegenerate && (
            <button
              type="button"
              disabled={isRegenerating}
              onClick={onRegenerate}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-border-main bg-bg-secondary px-3 text-xs font-semibold text-text-main hover:border-accent-primary disabled:opacity-50"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", isRegenerating && "animate-spin")} aria-hidden="true" />
              Regenerate section
            </button>
          )}
        </div>
      )}
    </div>
  );
}
