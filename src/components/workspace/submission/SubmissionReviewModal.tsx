"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Copy, FileDown, Info, Send, X } from "lucide-react";
import type {
  WorkspaceDocument, WorkspaceJudgingCriterion, WorkspaceMember, WorkspaceProjectSummary, WorkspaceSubmissionItem,
} from "@/lib/workspace/types";
import { copyTextToClipboard } from "@/lib/idea-discovery/format";
import { exportDocumentAsPdf } from "@/components/workspace/docs/docs-utils";
import { Button } from "@/components/ui/button";
import { buildSubmissionSummaryMarkdown } from "./submission-utils";

interface SubmissionReviewModalProps {
  isOpen: boolean;
  project: WorkspaceProjectSummary;
  items: WorkspaceSubmissionItem[];
  members: WorkspaceMember[];
  documents: WorkspaceDocument[];
  criteria: WorkspaceJudgingCriterion[];
  canEdit: boolean;
  isSubmitted: boolean;
  onMarkSubmitted: () => Promise<boolean>;
  onClose: () => void;
}

export function SubmissionReviewModal({
  isOpen, project, items, members, documents, criteria, canEdit, isSubmitted, onMarkSubmitted, onClose,
}: SubmissionReviewModalProps) {
  const [isCopied, setIsCopied] = React.useState(false);
  const [isBusy, setIsBusy] = React.useState(false);

  if (!isOpen) return null;

  const openOptional = items.filter((i) => !i.required && i.status !== "ready");
  const memberName = (uid: string | null) => members.find((m) => m.userId === uid)?.fullName ?? "Unassigned";
  const summaryMd = buildSubmissionSummaryMarkdown(project, items, members, documents, criteria);

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="sub-review-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="max-h-[88vh] w-full max-w-3xl space-y-4 overflow-y-auto rounded-2xl border border-border-main bg-bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-main pb-3">
          <h2 id="sub-review-title" className="text-base font-bold text-text-main">Final Submission Review — {project.name}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-main"><X className="h-4 w-4" /></button>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-border-main bg-bg-secondary p-3.5 text-xs text-text-secondary">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary" aria-hidden="true" />
          <p><strong className="text-text-main">Preparation notice:</strong> HackPrep does <strong>not</strong> submit anything to the external hackathon platform. Marking as submitted locks your checklist in HackPrep and prepares your summary for submission.</p>
        </div>

        {openOptional.length > 0 && (
          <div className="flex items-start gap-2 rounded-xl border border-warning-border bg-warning-bg p-3 text-xs text-warning-text">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div><strong>{openOptional.length} optional item(s) still open:</strong> {openOptional.map((o) => o.title).join(", ")}</div>
          </div>
        )}

        <ul className="divide-y divide-border-main rounded-xl border border-border-main bg-bg-secondary/40 text-xs">
          {items.map((it) => (
            <li key={it.id} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
              <div className="min-w-0 space-y-0.5">
                <p className="inline-flex items-center gap-1.5 font-semibold text-text-main">
                  <CheckCircle2 className={`h-3.5 w-3.5 ${it.status === "ready" ? "text-accent-primary" : "text-text-muted"}`} />
                  {it.title} <span className="font-normal text-text-muted">({it.required ? "Required" : "Optional"})</span>
                </p>
                {it.link && <p className="truncate text-[11px] text-text-secondary">{it.link}</p>}
              </div>
              <span className="text-[11px] text-text-muted">{memberName(it.ownerId)} · {it.status === "ready" ? "Ready" : "Open"}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-main pt-3">
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={() => { void copyTextToClipboard(summaryMd).then((ok) => { if (ok) { setIsCopied(true); setTimeout(() => setIsCopied(false), 1800); } }); }}>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" /> {isCopied ? "Copied summary" : "Copy submission summary"}
            </Button>
            <Button type="button" size="sm" variant="secondary" onClick={() => exportDocumentAsPdf(`${project.name} Submission`, summaryMd)}>
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" /> Export PDF
            </Button>
          </div>
          {canEdit && !isSubmitted && (
            <Button type="button" size="sm" disabled={isBusy} onClick={async () => { setIsBusy(true); const ok = await onMarkSubmitted(); setIsBusy(false); if (ok) onClose(); }}>
              <Send className="h-3.5 w-3.5" aria-hidden="true" /> {isBusy ? "Locking..." : "Mark as submitted"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
