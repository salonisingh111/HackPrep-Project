"use client";

import Link from "next/link";
import { BookmarkCheck, Eye, Loader2, Pencil, Plus } from "lucide-react";
import type {
  BlueprintProjectContext,
  BlueprintRevisionEntry,
  BlueprintStatus,
} from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";
import { BlueprintProgressTracker } from "./BlueprintProgressTracker";

interface BlueprintWorkspaceHeaderProps {
  context: BlueprintProjectContext;
  status: BlueprintStatus;
  hasUnsaved: boolean;
  latestRevision: number;
  viewedRevision: number;
  revisions: BlueprintRevisionEntry[];
  savedCount: number;
  isSaving: boolean;
  onSave: () => void;
  onSelectRevision: (rev: number) => void;
  onEditContext: () => void;
}

export function BlueprintWorkspaceHeader({
  context,
  status,
  hasUnsaved,
  latestRevision,
  viewedRevision,
  revisions,
  savedCount,
  isSaving,
  onSave,
  onSelectRevision,
  onEditContext,
}: BlueprintWorkspaceHeaderProps) {
  const isReadOnly = viewedRevision !== latestRevision;

  return (
    <div className="space-y-4">
      <header className="hp-report-enter flex flex-wrap items-end justify-between gap-4 border-b border-border-main pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-text-main sm:text-3xl">Technical Blueprint</h1>
            <span className="rounded-full border border-warning-border bg-warning-bg px-2.5 py-0.5 text-[11px] font-semibold capitalize text-warning-text">
              {status}{hasUnsaved ? " · unsaved changes" : ""}
            </span>
          </div>
          <p className="text-xs text-text-secondary">
            Turn a validated idea into a plan you can start building today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {revisions.length > 1 && (
            <select
              aria-label="Revision selector"
              value={viewedRevision}
              onChange={(e) => onSelectRevision(Number(e.target.value))}
              className="min-h-[40px] rounded-lg border border-border-main bg-input-bg px-3 text-xs font-semibold text-text-main"
            >
              {revisions.map((r) => (
                <option key={r.id} value={r.revision}>
                  Revision {r.revision}{r.revision === latestRevision ? " (Latest)" : ""}
                </option>
              ))}
            </select>
          )}
          {status === "approved" && context.projectId && (
            <Button asChild variant="secondary" size="sm">
              <Link href={`/project-workspace?projectId=${encodeURIComponent(context.projectId)}`}>Open Workspace</Link>
            </Button>
          )}
          <Button type="button" variant="secondary" size="sm" disabled={isSaving || isReadOnly} onClick={onSave}>
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <BookmarkCheck className="h-4 w-4 text-accent-primary" aria-hidden="true" />}
            {isSaving ? "Saving..." : status !== "draft" && !hasUnsaved ? "Saved" : "Save blueprint"}
          </Button>
          <Button asChild variant="secondary" size="sm">
            <Link href="/project-builder/blueprint?tab=saved">Saved blueprints ({savedCount})</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/project-builder/blueprint/new"><Plus className="h-4 w-4" /> New blueprint</Link>
          </Button>
        </div>
      </header>

      <div className="hp-report-enter flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-main bg-bg-card px-4 py-3 text-xs shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-text-main">{context.projectName}</span>
          {context.sourceValidationRevision && (
            <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 font-semibold text-accent-primary">
              Imported from Validator · Rev {context.sourceValidationRevision}
            </span>
          )}
          <span className="rounded-full border border-border-main bg-bg-secondary px-2 py-0.5 text-text-secondary">{context.difficulty}</span>
          <span className="rounded-full border border-border-main bg-bg-secondary px-2 py-0.5 text-text-secondary">{context.developmentTime}</span>
          <span className="rounded-full border border-border-main bg-bg-secondary px-2 py-0.5 text-text-secondary">{context.teamSize}</span>
          {context.preferredTechnologies.map((tech) => (
            <span key={tech} className="rounded-full border border-border-main bg-bg-secondary px-2 py-0.5 text-text-secondary">{tech}</span>
          ))}
        </div>
        {!isReadOnly && (
          <Button type="button" variant="secondary" size="sm" onClick={onEditContext}>
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit context
          </Button>
        )}
      </div>

      {isReadOnly && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning-border bg-warning-bg px-4 py-2 text-xs text-warning-text">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Eye className="h-4 w-4" aria-hidden="true" /> Viewing Revision {viewedRevision} (read-only snapshot)
          </span>
          <button type="button" onClick={() => onSelectRevision(latestRevision)} className="font-semibold underline">
            Back to Latest (Revision {latestRevision})
          </button>
        </div>
      )}

      <BlueprintProgressTracker activeStage={status === "approved" ? "handoff" : "review"} />
    </div>
  );
}
