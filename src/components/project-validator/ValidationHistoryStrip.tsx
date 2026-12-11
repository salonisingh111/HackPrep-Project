"use client";

import { History, Trash2 } from "lucide-react";
import type { SavedValidationRecord } from "@/lib/project-validator/types";

interface ValidationHistoryStripProps {
  records: SavedValidationRecord[];
  activeRecordId: string | null;
  deletingId: string | null;
  onLoadRecord: (record: SavedValidationRecord) => void;
  onDeleteRecord: (id: string) => void;
}

export function ValidationHistoryStrip({
  records,
  activeRecordId,
  deletingId,
  onLoadRecord,
  onDeleteRecord,
}: ValidationHistoryStripProps) {
  if (records.length === 0) return null;

  return (
    <section
      aria-labelledby="validation-history-heading"
      className="mx-auto max-w-[820px] rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
    >
      <div className="mb-3 flex items-center gap-2">
        <History className="h-4 w-4 text-accent-primary" aria-hidden="true" />
        <h2 id="validation-history-heading" className="text-sm font-bold text-text-main">
          Recent Saved Validations
        </h2>
      </div>

      <ul className="space-y-2">
        {records.map((rec) => {
          const isSelected = activeRecordId === rec.id;
          return (
            <li
              key={rec.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border-main bg-bg-secondary/60 px-4 py-2.5"
            >
              <button
                type="button"
                onClick={() => onLoadRecord(rec)}
                className="flex min-h-[44px] flex-1 flex-col justify-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <span className="text-sm font-semibold text-text-main">
                  {rec.projectName}
                  {isSelected && (
                    <span className="ml-2 text-[11px] font-medium text-accent-primary">(Loaded)</span>
                  )}
                </span>
                <span className="text-xs text-text-muted">
                  {rec.projectDomain} · {rec.report.verdict} ·{" "}
                  {new Date(rec.createdAt).toLocaleDateString()}
                </span>
              </button>

              <button
                type="button"
                aria-label={`Delete validation for ${rec.projectName}`}
                disabled={deletingId === rec.id}
                onClick={() => onDeleteRecord(rec.id)}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border-main bg-bg-card text-text-secondary transition-colors duration-150 hover:border-danger-border hover:text-danger-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
