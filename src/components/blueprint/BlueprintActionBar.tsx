"use client";

import Link from "next/link";
import { ArrowRight, BookmarkCheck, Download, Loader2, RotateCcw } from "lucide-react";
import { formatUtcTimeLabel } from "@/lib/blueprint/normalize";
import type { BlueprintStatus } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BlueprintActionBarProps {
  blueprintId: string;
  status: BlueprintStatus;
  hasUnsaved: boolean;
  savedAt: string;
  isSaving: boolean;
  isReadOnly: boolean;
  canUndoRegen: boolean;
  isSummaryUnlocked: boolean;
  isPulsing: boolean;
  onSave: () => void;
  onExportPdf: () => void;
  onUndoRegen: () => void;
  onSendApprovedChanges?: () => void;
}

export function BlueprintActionBar({
  blueprintId,
  status,
  hasUnsaved,
  savedAt,
  isSaving,
  isReadOnly,
  canUndoRegen,
  isSummaryUnlocked,
  isPulsing,
  onSave,
  onExportPdf,
  onUndoRegen,
  onSendApprovedChanges,
}: BlueprintActionBarProps) {
  const timeStr = formatUtcTimeLabel(savedAt);

  return (
    <footer className="flex flex-col justify-between gap-3 rounded-2xl border border-border-main bg-bg-card px-6 py-4 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
      <div className="text-xs">
        <p className="font-medium text-text-main">
          {hasUnsaved ? "Unsaved changes." : status === "approved" ? `Approved blueprint · Saved at ${timeStr}` : `Saved at ${timeStr}`}
        </p>
        <p className="text-text-muted">AI suggestions are not verified facts.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {canUndoRegen && !isReadOnly && (
          <Button type="button" variant="secondary" size="sm" onClick={onUndoRegen}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Undo last change
          </Button>
        )}

        <Button type="button" variant="secondary" size="sm" disabled={isSaving || isReadOnly} onClick={onSave}>
          {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BookmarkCheck className="h-3.5 w-3.5" />}
          Save blueprint
        </Button>

        <Button type="button" variant="secondary" size="sm" onClick={onExportPdf}>
          <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export PDF
        </Button>

        {status === "approved" && onSendApprovedChanges && (
          <Button type="button" variant="secondary" size="sm" onClick={onSendApprovedChanges}>
            Send changes to Workspace
          </Button>
        )}

        {isSummaryUnlocked ? (
          <Button asChild className={cn("active:scale-[0.97]", isPulsing && "hp-pulse-ring")}>
            <Link href={`/project-builder/blueprint/${encodeURIComponent(blueprintId)}/handoff`}>
              Approve &amp; hand off <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        ) : (
          <Button type="button" disabled title="Review all 7 blueprint sections first">
            Review all sections to approve
          </Button>
        )}
      </div>
    </footer>
  );
}
