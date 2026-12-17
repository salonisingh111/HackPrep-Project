"use client";

import type { ValidatorFixItem } from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";

interface FixApplyPreviewDialogProps {
  item: ValidatorFixItem | null;
  beforeText: string;
  afterText: string;
  fieldLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function FixApplyPreviewDialog({
  item,
  beforeText,
  afterText,
  fieldLabel,
  onConfirm,
  onCancel,
}: FixApplyPreviewDialogProps) {
  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fix-preview-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-[540px] space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <div>
          <h3 id="fix-preview-heading" className="text-base font-bold text-text-main">
            Apply fix to {fieldLabel}?
          </h3>
          <p className="mt-1 text-xs text-text-secondary">{item.title}</p>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="rounded-xl border border-border-main bg-bg-secondary/70 p-3">
            <p className="font-semibold text-text-muted">Before ({fieldLabel})</p>
            <p className="mt-1 leading-relaxed text-text-secondary">{beforeText || "Empty"}</p>
          </div>
          <div className="rounded-xl border border-accent-primary/35 bg-accent-soft/45 p-3">
            <p className="font-semibold text-accent-primary">After</p>
            <p className="mt-1 leading-relaxed text-text-main">{afterText}</p>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={onCancel}>Cancel</Button>
          <Button type="button" size="sm" onClick={onConfirm}>Confirm &amp; Update Draft</Button>
        </div>
      </div>
    </div>
  );
}
