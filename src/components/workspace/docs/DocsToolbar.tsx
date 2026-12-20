"use client";

import { Bold, Code, Copy, Eye, FileDown, Heading2, History, Link2, List, Pencil, Save, Send, Table } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MarkdownAction } from "./docs-utils";

export type DocSaveState = "idle" | "saving" | "saved" | "failed";

interface DocsToolbarProps {
  saveState: DocSaveState;
  savedAtLabel: string;
  isPreview: boolean;
  isDecisionLog: boolean;
  canEdit: boolean;
  isCopied: boolean;
  versionCount: number;
  onFormat: (action: MarkdownAction) => void;
  onTogglePreview: () => void;
  onManualSave: () => void;
  onOpenHistory: () => void;
  onCopyMarkdown: () => void;
  onExportPdf: () => void;
  onOpenAddToSubmission: () => void;
}

export function DocsToolbar(props: DocsToolbarProps) {
  const { saveState, savedAtLabel, isPreview, isDecisionLog, canEdit, isCopied, versionCount } = props;

  const statusText =
    saveState === "saving"
      ? "Saving..."
      : saveState === "failed"
        ? "Failed, retrying"
        : savedAtLabel
          ? `Saved at ${savedAtLabel}`
          : "Up to date";

  return (
    <div className="space-y-2 border-b border-border-main pb-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {!isDecisionLog && canEdit && !isPreview ? (
          <div className="flex flex-wrap items-center gap-1">
            {[
              { id: "heading" as const, label: "Heading", Icon: Heading2 },
              { id: "bold" as const, label: "Bold", Icon: Bold },
              { id: "list" as const, label: "List", Icon: List },
              { id: "link" as const, label: "Link", Icon: Link2 },
              { id: "code" as const, label: "Code block", Icon: Code },
              { id: "table" as const, label: "Table", Icon: Table },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                title={label}
                aria-label={label}
                onClick={() => props.onFormat(id)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-main bg-bg-secondary text-text-secondary hover:text-text-main"
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : (
          <span className="text-[11px] font-medium text-text-muted">
            {isDecisionLog ? "Structured Decision Log" : isPreview ? "Markdown Preview" : "Read-only view"}
          </span>
        )}

        <span className={`hp-count-fade text-[11px] font-medium ${saveState === "failed" ? "text-danger-text" : "text-text-muted"}`}>
          {statusText}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {!isDecisionLog && (
          <Button type="button" variant="secondary" size="sm" onClick={props.onTogglePreview}>
            {isPreview ? <><Pencil className="h-3.5 w-3.5" /> Edit</> : <><Eye className="h-3.5 w-3.5" /> Preview</>}
          </Button>
        )}
        {canEdit && (
          <Button type="button" size="sm" onClick={props.onManualSave}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" /> Save version
          </Button>
        )}
        <Button type="button" variant="secondary" size="sm" onClick={props.onOpenHistory}>
          <History className="h-3.5 w-3.5" aria-hidden="true" /> History ({versionCount})
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={props.onCopyMarkdown}>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" /> {isCopied ? "Copied MD" : "Copy MD"}
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={props.onExportPdf}>
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" /> Export PDF
        </Button>
        {canEdit && (
          <Button type="button" variant="secondary" size="sm" onClick={props.onOpenAddToSubmission}>
            <Send className="h-3.5 w-3.5" aria-hidden="true" /> Add to submission
          </Button>
        )}
      </div>
    </div>
  );
}
