"use client";

import { Button } from "@/components/ui/button";
import type { SavedBlueprintRecord } from "@/lib/blueprint/types";

interface BlueprintDeleteModalProps {
  blueprint: SavedBlueprintRecord | null;
  onCancel: () => void;
  onConfirm: (id: string) => void;
}

export function BlueprintDeleteModal({ blueprint, onCancel, onConfirm }: BlueprintDeleteModalProps) {
  if (!blueprint) return null;

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <h3 className="text-base font-bold text-text-main">Delete blueprint?</h3>
        <p className="text-xs text-text-secondary">
          Removes &ldquo;{blueprint.projectContext.projectName}&rdquo; and revisions. Existing Workspace tasks stay untouched.
        </p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={onCancel}>Cancel</Button>
          <Button type="button" size="sm" className="bg-rose-600 text-white hover:bg-rose-700" onClick={() => onConfirm(blueprint.id)}>Delete</Button>
        </div>
      </div>
    </div>
  );
}
