"use client";

import { AlertCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UnsavedDraftPromptModalProps {
  isOpen: boolean;
  changeCount: number;
  isBusy: boolean;
  onSaveAndContinue: () => void;
  onContinueWithoutSaving: () => void;
  onCancel: () => void;
}

export function UnsavedDraftPromptModal({
  isOpen,
  changeCount,
  isBusy,
  onSaveAndContinue,
  onContinueWithoutSaving,
  onCancel,
}: UnsavedDraftPromptModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="unsaved-blueprint-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) onCancel();
      }}
    >
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 text-text-main shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-warning-border bg-warning-bg text-warning-text">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 id="unsaved-blueprint-title" className="text-base font-bold text-text-main">
              Save edited draft before continuing?
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close"
            disabled={isBusy}
            onClick={onCancel}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-text-secondary">
          You have {changeCount} unsaved {changeCount === 1 ? "edit" : "edits"} to this project. Saving first keeps your Technical Blueprint synced with the latest details.
        </p>

        <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" size="sm" disabled={isBusy} onClick={onCancel}>
            Stay on page
          </Button>
          <Button type="button" variant="secondary" size="sm" disabled={isBusy} onClick={onContinueWithoutSaving}>
            Continue as validated
          </Button>
          <Button type="button" size="sm" disabled={isBusy} onClick={onSaveAndContinue}>
            Save &amp; Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
