"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeft, Download } from "lucide-react";
import { formatSectionLabel } from "@/lib/blueprint/mappers";
import { openBlueprintPrintWindow } from "@/lib/blueprint/sql-export";
import { BLUEPRINT_SECTION_KEYS, type SavedBlueprintRecord } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";

interface HandoffReviewSidebarProps {
  record: SavedBlueprintRecord;
  unverifiedCount: number;
}

export function HandoffReviewSidebar({ record, unverifiedCount }: HandoffReviewSidebarProps) {
  const { sectionStatus, projectContext, sections } = record;
  return (
    <aside className="space-y-4 rounded-2xl border border-border-main bg-bg-card p-5 shadow-[var(--shadow-card)] lg:self-start">
      <h2 className="text-base font-bold text-text-main">Final review</h2>
      <ul className="divide-y divide-border-main text-xs">
        {BLUEPRINT_SECTION_KEYS.map((key) => {
          const st = sectionStatus[key];
          const isOk = st === "reviewed" || st === "edited" || key === "summary";
          return (
            <li key={key} className="flex items-center justify-between py-2.5">
              <span className="text-text-main">{formatSectionLabel(key)}</span>
              {key === "apis" && unverifiedCount > 0 ? (
                <span className="rounded-full border border-warning-border bg-warning-bg px-2 py-0.5 text-[10px] font-semibold text-warning-text">
                  {unverifiedCount} unverified
                </span>
              ) : (
                <span className={isOk ? "rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300" : "rounded-full border border-warning-border bg-warning-bg px-2 py-0.5 text-[10px] font-semibold text-warning-text"}>
                  {isOk ? "Reviewed" : "Not reviewed"}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      {unverifiedCount > 0 && (
        <div className="rounded-xl border border-warning-border bg-warning-bg p-3 text-[11px] text-warning-text">
          <AlertTriangle className="mb-1 h-4 w-4" aria-hidden="true" />
          {unverifiedCount} API item(s) still unverified and will never become tasks.
        </div>
      )}

      <div className="flex flex-wrap gap-2 pt-2">
        <Button asChild variant="secondary" size="sm">
          <Link href={`/project-builder/blueprint/${record.id}`}><ArrowLeft className="h-3.5 w-3.5" /> Back to edit</Link>
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={() => openBlueprintPrintWindow(projectContext, sections, record.revision)}>
          <Download className="h-3.5 w-3.5" /> Export PDF
        </Button>
      </div>
    </aside>
  );
}
