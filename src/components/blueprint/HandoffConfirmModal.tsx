"use client";

import { Loader2, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HandoffConfirmModalProps {
  isOpen: boolean;
  projectName: string;
  taskCount: number;
  phaseCount: number;
  revision: number;
  setDueDates: boolean;
  keepLinked: boolean;
  isBusy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function HandoffConfirmModal({
  isOpen,
  projectName,
  taskCount,
  phaseCount,
  revision,
  setDueDates,
  keepLinked,
  isBusy,
  onConfirm,
  onCancel,
}: HandoffConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="handoff-confirm-h" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-accent-primary" aria-hidden="true" />
            <h3 id="handoff-confirm-h" className="text-base font-bold text-text-main">
              Confirm Workspace handoff
            </h3>
          </div>
          <button type="button" aria-label="Close" onClick={onCancel} disabled={isBusy} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-main text-text-secondary">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ul className="space-y-1.5 rounded-xl border border-border-main bg-bg-secondary/60 p-3.5 text-xs text-text-secondary">
          <li>• Create / link workspace project <strong className="text-text-main">{projectName}</strong></li>
          <li>• Transfer <strong className="text-text-main">{taskCount} tasks</strong> across {phaseCount} phases in one atomic transaction</li>
          <li>• Due dates from roadmap: <strong className="text-text-main">{setDueDates ? "Enabled" : "None"}</strong></li>
          <li>• Link blueprint reference: <strong className="text-text-main">{keepLinked ? "Yes (read-only)" : "No"}</strong></li>
          <li>• Lock Revision {revision} as Approved (future edits stay separate)</li>
        </ul>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={onCancel} disabled={isBusy}>Cancel</Button>
          <Button type="button" size="sm" onClick={onConfirm} disabled={isBusy}>
            {isBusy ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Transferring...</> : "Confirm & Send Tasks"}
          </Button>
        </div>
      </div>
    </div>
  );
}
