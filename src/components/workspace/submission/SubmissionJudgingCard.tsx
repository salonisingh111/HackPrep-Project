"use client";

import { AlertCircle, CheckCircle2, HelpCircle, Scale } from "lucide-react";
import type { WorkspaceDocument, WorkspaceJudgingCriterion, WorkspaceSubmissionItem } from "@/lib/workspace/types";
import { evaluateJudgingCriterion } from "./submission-utils";

interface SubmissionJudgingCardProps {
  criteria: WorkspaceJudgingCriterion[];
  items: WorkspaceSubmissionItem[];
  documents: WorkspaceDocument[];
  isOwner: boolean;
  isLocked: boolean;
  onMapCriterion: (id: string, submissionItemId: string | null, linkedDocId: string | null) => Promise<void>;
}

export function SubmissionJudgingCard({
  criteria, items, documents, isOwner, isLocked, onMapCriterion,
}: SubmissionJudgingCardProps) {
  if (criteria.length === 0) return null;

  return (
    <section className="space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div>
        <h3 className="flex items-center gap-2 text-base font-bold text-text-main">
          <Scale className="h-4 w-4 text-accent-primary" aria-hidden="true" /> Judging Criteria Coverage ({criteria.length})
        </h3>
        <p className="text-xs text-text-secondary">
          Coverage updates from the status of each criterion&apos;s mapped checklist item or workspace document.
        </p>
      </div>

      <div className="space-y-2.5 text-xs">
        {criteria.map((c) => {
          const ev = evaluateJudgingCriterion(c, items, documents);
          const badgeCls =
            ev.status === "Covered"
              ? "border-accent-primary/40 bg-accent-soft text-accent-primary"
              : ev.status === "Partly"
                ? "border-warning-border bg-warning-bg text-warning-text"
                : "border-border-main bg-bg-secondary text-text-secondary";
          const Icon = ev.status === "Covered" ? CheckCircle2 : ev.status === "Partly" ? AlertCircle : HelpCircle;

          return (
            <div key={c.id} className="grid gap-3 rounded-xl border border-border-main bg-bg-secondary/50 p-3.5 md:grid-cols-[1fr_200px_200px] md:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-text-main">{c.criterion}</strong>
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeCls}`}>
                    <Icon className="h-3 w-3" aria-hidden="true" /> {ev.status}
                  </span>
                </div>
                <p className="text-[11px] text-text-secondary">{ev.reason}</p>
              </div>

              <select
                aria-label={`Map checklist item to ${c.criterion}`}
                disabled={!isOwner || isLocked}
                value={c.submissionItemId ?? ""}
                onChange={(e) => void onMapCriterion(c.id, e.target.value || null, c.linkedDocId)}
                className="min-h-[38px] rounded-lg border border-border-main bg-input-bg px-2.5 text-xs text-text-main disabled:opacity-65"
              >
                <option value="">Map checklist item...</option>
                {items.map((it) => <option key={it.id} value={it.id}>{it.title} ({it.status})</option>)}
              </select>

              <select
                aria-label={`Map document to ${c.criterion}`}
                disabled={!isOwner || isLocked}
                value={c.linkedDocId ?? ""}
                onChange={(e) => void onMapCriterion(c.id, c.submissionItemId, e.target.value || null)}
                className="min-h-[38px] rounded-lg border border-border-main bg-input-bg px-2.5 text-xs text-text-main disabled:opacity-65"
              >
                <option value="">Map workspace doc...</option>
                {documents.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
              </select>
            </div>
          );
        })}
      </div>
    </section>
  );
}
