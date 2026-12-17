"use client";

import * as React from "react";
import { RefreshCw, X } from "lucide-react";
import { formatSectionLabel } from "@/lib/blueprint/mappers";
import type { BlueprintSectionKey } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";

interface SectionRegenerateModalProps {
  sectionKey: Exclude<BlueprintSectionKey, "summary"> | null;
  isBusy: boolean;
  onConfirm: (note: string) => void;
  onClose: () => void;
}

export function SectionRegenerateModal({
  sectionKey,
  isBusy,
  onConfirm,
  onClose,
}: SectionRegenerateModalProps) {
  const [note, setNote] = React.useState("");

  React.useEffect(() => {
    if (sectionKey) setNote("");
  }, [sectionKey]);

  if (!sectionKey) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="regen-sec-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="regen-sec-title" className="text-base font-bold text-text-main">
              Regenerate {formatSectionLabel(sectionKey)}
            </h3>
            <p className="mt-1 text-xs text-text-secondary">
              Other sections stay unchanged and are passed as context so everything stays aligned.
            </p>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} disabled={isBusy} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="regen-note" className="text-xs font-semibold text-text-main">Optional adjustment note</label>
          <textarea
            id="regen-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Make it simpler, or prefer FastAPI for backend..."
            className="flex w-full rounded-lg border border-border-main bg-input-bg p-3 text-xs text-text-main focus:border-accent-primary focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={onClose} disabled={isBusy}>Cancel</Button>
          <Button type="button" size="sm" onClick={() => onConfirm(note)} disabled={isBusy}>
            <RefreshCw className={isBusy ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} aria-hidden="true" />
            Regenerate section
          </Button>
        </div>
      </div>
    </div>
  );
}
