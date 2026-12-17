"use client";

import * as React from "react";
import { RefreshCw, X } from "lucide-react";
import type { BlueprintProjectContext } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";
import { BlueprintNewFormFields } from "./BlueprintNewFormFields";

interface BlueprintContextDrawerProps {
  isOpen: boolean;
  context: BlueprintProjectContext;
  isBusy: boolean;
  onSaveOnly: (nextContext: BlueprintProjectContext) => Promise<void>;
  onSaveAndRegenerateAll: (nextContext: BlueprintProjectContext) => Promise<void>;
  onClose: () => void;
}

export function BlueprintContextDrawer({
  isOpen,
  context,
  isBusy,
  onSaveOnly,
  onSaveAndRegenerateAll,
  onClose,
}: BlueprintContextDrawerProps) {
  const [draft, setDraft] = React.useState(context);

  React.useEffect(() => {
    if (isOpen) setDraft(context);
  }, [isOpen, context]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ctx-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      onClick={(e) => { if (e.target === e.currentTarget && !isBusy) onClose(); }}
    >
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-border-main bg-bg-card p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-border-main pb-4">
          <div>
            <h2 id="ctx-drawer-title" className="text-lg font-bold text-text-main">Edit project context</h2>
            <p className="mt-0.5 text-xs text-text-secondary">
              Updating context marks affected sections as outdated until regenerated.
            </p>
          </div>
          <button type="button" aria-label="Close drawer" onClick={onClose} disabled={isBusy} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="my-4 flex-1 overflow-y-auto pr-1">
          <BlueprintNewFormFields context={draft} isDisabled={isBusy} onChange={setDraft} />
        </div>

        <div className="flex flex-wrap justify-end gap-2.5 border-t border-border-main pt-4">
          <Button type="button" variant="secondary" size="sm" disabled={isBusy} onClick={() => void onSaveOnly(draft)}>
            Save context (mark outdated)
          </Button>
          <Button type="button" size="sm" disabled={isBusy} onClick={() => void onSaveAndRegenerateAll(draft)}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Save &amp; Regenerate all
          </Button>
        </div>
      </div>
    </div>
  );
}
