"use client";

import * as React from "react";
import { ArrowUpRight, CheckCircle2, RotateCcw, Sparkles } from "lucide-react";
import type { ProjectValidatorInput, ValidatorFixItem } from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { FixApplyPreviewDialog } from "./FixApplyPreviewDialog";
import { STATUS_VISUAL_MAP } from "./status-styles";

interface ValidatorFixChecklistProps {
  items: ValidatorFixItem[];
  input: ProjectValidatorInput;
  resolvedFixes: string[];
  isReadOnly?: boolean;
  undoBannerText?: string | null;
  onUndoLastFix?: () => void;
  onToggleFix: (title: string) => void;
  onApplyActionFix: (item: ValidatorFixItem) => void;
  onSaveMissingInfoFix: (item: ValidatorFixItem, value: string) => void;
}

const SECTION_TARGET_MAP: Record<string, string> = {
  "sec-1": "sec-idea-analysis",
  "sec-2": "sec-feasibility",
  "sec-3": "sec-features",
  "sec-4": "sec-skills",
  "sec-5": "sec-risks",
  "sec-6": "sec-recommendations",
  "sec-judging": "sec-judging",
};

export function ValidatorFixChecklist({
  items,
  input,
  resolvedFixes,
  isReadOnly = false,
  undoBannerText = null,
  onUndoLastFix,
  onToggleFix,
  onApplyActionFix,
  onSaveMissingInfoFix,
}: ValidatorFixChecklistProps) {
  const [previewItem, setPreviewItem] = React.useState<ValidatorFixItem | null>(null);
  const [missingDrafts, setMissingDrafts] = React.useState<Record<string, string>>({});

  if (items.length === 0) return null;
  const openCount = items.filter((item) => !resolvedFixes.includes(item.title)).length;

  const getFieldMeta = (item: ValidatorFixItem) => {
    const field = item.field_to_update === "problemStatement" ? "problemStatement" : "proposedSolution";
    const before = field === "problemStatement" ? input.problemStatement : input.proposedSolution;
    const after = item.suggested_value?.trim() || `${before} (Scope focused: ${item.title})`;
    return { label: field === "problemStatement" ? "Problem statement" : "Proposed solution", before, after };
  };

  const scrollToSource = (src: string) => {
    const id = SECTION_TARGET_MAP[src] ?? src;
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section aria-labelledby="fix-checklist-heading" className="rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 id="fix-checklist-heading" className="text-base font-bold text-text-main">Fix these before the blueprint</h3>
        <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold", openCount === 0 ? STATUS_VISUAL_MAP.ready.badgeClass : STATUS_VISUAL_MAP.tight.badgeClass)}>
          {openCount === 0 && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
          {openCount === 0 ? "All fixed" : `${openCount} open`}
        </span>
      </div>

      {undoBannerText && onUndoLastFix && (
        <div role="status" className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-accent-primary/35 bg-accent-soft px-3.5 py-2 text-xs text-text-main">
          <span>Applied: &ldquo;{undoBannerText}&rdquo;</span>
          <button type="button" onClick={onUndoLastFix} className="inline-flex items-center gap-1 font-semibold text-accent-primary hover:underline">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Undo
          </button>
        </div>
      )}

      <ul className="space-y-2.5">
        {items.map((item) => {
          const isDone = resolvedFixes.includes(item.title);
          const priorityTone = item.priority === "critical" ? STATUS_VISUAL_MAP.blocked : STATUS_VISUAL_MAP.tight;
          return (
            <li key={item.id} className="rounded-xl border border-border-main bg-bg-secondary/60 px-3.5 py-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <label className="flex flex-1 cursor-pointer items-start gap-2.5">
                  <input type="checkbox" disabled={isReadOnly} checked={isDone} onChange={() => onToggleFix(item.title)} className="mt-1 h-4 w-4 accent-accent-primary" />
                  <div className="space-y-1">
                    <span className={cn("block text-xs font-medium", isDone ? "line-through text-text-muted" : "text-text-main")}>{item.title}</span>
                    <div className="flex flex-wrap items-center gap-2 text-[10px]">
                      <span className={cn("rounded-full border px-2 py-0.5 font-semibold capitalize", priorityTone.badgeClass)}>{item.priority}</span>
                      <button type="button" onClick={() => scrollToSource(item.source_section)} className="inline-flex items-center gap-0.5 font-medium text-text-secondary hover:text-accent-primary">
                        View in report <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </label>

                {!isReadOnly && !isDone && item.type === "action" && (
                  <Button type="button" variant="secondary" size="sm" onClick={() => setPreviewItem(item)}>
                    <Sparkles className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" /> Apply to idea
                  </Button>
                )}
              </div>

              {!isReadOnly && !isDone && item.type === "missing_info" && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-6">
                  <Input
                    value={missingDrafts[item.id] ?? ""}
                    onChange={(e) => setMissingDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    placeholder={`Enter ${item.field_to_update || "details"} (comma-separated for lists)...`}
                    className="h-9 flex-1 text-xs"
                  />
                  <Button
                    type="button"
                    size="sm"
                    disabled={!(missingDrafts[item.id] ?? "").trim()}
                    onClick={() => {
                      onSaveMissingInfoFix(item, missingDrafts[item.id] ?? "");
                      setMissingDrafts((p) => ({ ...p, [item.id]: "" }));
                    }}
                  >
                    Save info
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <FixApplyPreviewDialog
        item={previewItem}
        fieldLabel={previewItem ? getFieldMeta(previewItem).label : ""}
        beforeText={previewItem ? getFieldMeta(previewItem).before : ""}
        afterText={previewItem ? getFieldMeta(previewItem).after : ""}
        onConfirm={() => { if (previewItem) { onApplyActionFix(previewItem); setPreviewItem(null); } }}
        onCancel={() => setPreviewItem(null)}
      />
    </section>
  );
}
