"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Copy, Eye, FileDown, FolderPlus, Scale, Trash2 } from "lucide-react";
import { exportDiscoveryIdeaAsPdf, formatDiscoveryIdeaAsText } from "@/lib/idea-discovery/format";
import type { SavedDiscoveryIdeaRecord } from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SavedIdeaTitleEditor } from "./SavedIdeaTitleEditor";

interface SavedIdeaCardProps {
  record: SavedDiscoveryIdeaRecord;
  isCompared: boolean;
  isBusyWorkspace: boolean;
  onRename: (id: string, title: string) => Promise<boolean>;
  onViewDetails: () => void;
  onToggleCompare: () => void;
  onRequestDelete: () => void;
  onCreateWorkspace: () => void;
}

export function SavedIdeaCard({
  record,
  isCompared,
  isBusyWorkspace,
  onRename,
  onViewDetails,
  onToggleCompare,
  onRequestDelete,
  onCreateWorkspace,
}: SavedIdeaCardProps) {
  const [isCopied, setIsCopied] = React.useState(false);
  const displayTitle = record.customTitle || record.idea.title;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatDiscoveryIdeaAsText(record.idea, record.domain));
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 2000);
    } catch {
      // Ignore clipboard failures.
    }
  };

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 font-semibold text-accent-primary">
            {record.status === "validated" ? "Validated" : "Saved"}
          </span>
          <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 font-medium text-text-main">{record.idea.difficulty}</span>
          {record.domain && <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-text-secondary">{record.domain}</span>}
          <span className="ml-auto text-[11px] text-text-muted">
            {new Date(record.createdAt).toLocaleDateString()}
          </span>
          {record.validatorId && (
            <Link href={`/project-builder/validator/${encodeURIComponent(record.validatorId)}`} className="rounded-full border border-accent-primary/40 bg-accent-soft px-2.5 py-0.5 font-medium text-accent-primary hover:underline">
              Sent to Validator
            </Link>
          )}
        </div>

        <SavedIdeaTitleEditor
          originalTitle={record.idea.title}
          customTitle={record.customTitle}
          onSaveRename={(title) => onRename(record.id, title)}
        />

        <p className="line-clamp-2 text-xs leading-relaxed text-text-secondary">{record.idea.concept}</p>

        <div className="flex flex-wrap gap-1.5">
          {record.idea.techStack.slice(0, 4).map((tech) => (
            <span key={tech} className="rounded-md border border-border-main bg-bg-secondary px-2 py-0.5 text-[11px] text-text-secondary">{tech}</span>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-2 border-t border-border-main pt-4">
        <div className="grid grid-cols-4 gap-1.5">
          <button type="button" onClick={onViewDetails} className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-border-main bg-bg-secondary px-2 text-[11px] font-medium text-text-main hover:border-accent-primary/45">
            <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Details
          </button>
          <button
            type="button"
            aria-pressed={isCompared}
            onClick={onToggleCompare}
            className={cn(
              "inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border px-2 text-[11px] font-medium",
              isCompared ? "border-accent-primary bg-accent-soft text-accent-primary" : "border-border-main bg-bg-secondary text-text-main hover:border-accent-primary/45"
            )}
          >
            <Scale className="h-3.5 w-3.5" aria-hidden="true" /> Compare
          </button>
          <button type="button" onClick={() => void handleCopy()} className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-border-main bg-bg-secondary px-2 text-[11px] font-medium text-text-main hover:border-accent-primary/45">
            <Copy className="h-3.5 w-3.5" aria-hidden="true" /> {isCopied ? "Copied" : "Copy"}
          </button>
          <button type="button" onClick={() => exportDiscoveryIdeaAsPdf(record.idea, record.domain)} className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-border-main bg-bg-secondary px-2 text-[11px] font-medium text-text-main hover:border-accent-primary/45">
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" /> PDF
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button type="button" onClick={onRequestDelete} aria-label={`Remove ${displayTitle}`} className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-text-secondary hover:bg-danger-bg hover:text-danger-text">
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
            </button>
            <button type="button" onClick={onCreateWorkspace} disabled={isBusyWorkspace} className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-text-secondary hover:bg-bg-secondary hover:text-text-main">
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" /> {isBusyWorkspace ? "Creating..." : "Workspace"}
            </button>
          </div>
          <Button asChild size="sm">
            <Link href={`/project-builder/validator?ideaId=${encodeURIComponent(record.id)}`}>
              Validate <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
