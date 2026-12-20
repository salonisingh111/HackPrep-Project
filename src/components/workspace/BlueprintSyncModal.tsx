"use client";

import * as React from "react";
import { GitCompareArrows, X } from "lucide-react";
import type { BlueprintSyncDiff } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";

interface BlueprintSyncModalProps {
  isOpen: boolean;
  projectId: string;
  diff: BlueprintSyncDiff | null;
  onClose: () => void;
  onSynced: () => void;
}

export function BlueprintSyncModal({
  isOpen, projectId, diff, onClose, onSynced,
}: BlueprintSyncModalProps) {
  const [selectedAdded, setSelectedAdded] = React.useState<string[]>([]);
  const [selectedUpdated, setSelectedUpdated] = React.useState<string[]>([]);
  const [selectedRemoved, setSelectedRemoved] = React.useState<string[]>([]);
  const [isBusy, setIsBusy] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!diff || !isOpen) return;
    setSelectedAdded(diff.added.map((a) => a.blueprintRef));
    setSelectedUpdated(diff.updated.map((u) => u.taskId));
    setSelectedRemoved([]);
    setErrorMsg(null);
  }, [diff, isOpen]);

  if (!isOpen || !diff) return null;

  const toggle = (list: string[], id: string, setList: React.Dispatch<React.SetStateAction<string[]>>) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleApply = async () => {
    setIsBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/workspace/v2/blueprint-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          newRevision: diff.latestRevision,
          addedTasks: diff.added.filter((a) => selectedAdded.includes(a.blueprintRef)),
          updatedTasks: diff.updated.filter((u) => selectedUpdated.includes(u.taskId)),
          removedTaskIds: selectedRemoved,
        }),
      });
      const json = (await res.json()) as { error: string | null };
      if (!res.ok || json.error) { setErrorMsg(json.error ?? "Sync failed."); return; }
      onSynced();
      onClose();
    } catch { setErrorMsg("Network error during blueprint sync."); }
    finally { setIsBusy(false); }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="bp-sync-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="max-h-[85vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <GitCompareArrows className="h-5 w-5 text-accent-primary" aria-hidden="true" />
            <h2 id="bp-sync-title" className="text-base font-bold text-text-main">
              Blueprint updated to Rev {diff.latestRevision}
            </h2>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs text-text-secondary">
          Existing workspace edits are never overwritten automatically. Choose which changes from Blueprint Revision {diff.latestRevision} to apply:
        </p>

        <div className="space-y-3 text-xs">
          {diff.added.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-border-main bg-bg-secondary/60 p-3">
              <p className="font-bold text-accent-primary">Added tasks ({diff.added.length})</p>
              {diff.added.map((a) => (
                <label key={a.blueprintRef} className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" checked={selectedAdded.includes(a.blueprintRef)} onChange={() => toggle(selectedAdded, a.blueprintRef, setSelectedAdded)} className="h-4 w-4 accent-accent-primary" />
                  <span className="text-text-main">{a.title}</span>
                </label>
              ))}
            </div>
          )}

          {diff.updated.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-border-main bg-bg-secondary/60 p-3">
              <p className="font-bold text-warning-text">Changed tasks ({diff.updated.length})</p>
              {diff.updated.map((u) => (
                <label key={u.taskId} className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" checked={selectedUpdated.includes(u.taskId)} onChange={() => toggle(selectedUpdated, u.taskId, setSelectedUpdated)} className="h-4 w-4 accent-accent-primary" />
                  <span className="text-text-main">{u.oldTitle} → <strong>{u.title}</strong></span>
                </label>
              ))}
            </div>
          )}

          {diff.removed.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-danger-border bg-danger-bg/50 p-3">
              <p className="font-bold text-danger-text">Removed in Blueprint ({diff.removed.length})</p>
              {diff.removed.map((r) => (
                <label key={r.taskId} className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" checked={selectedRemoved.includes(r.taskId)} onChange={() => toggle(selectedRemoved, r.taskId, setSelectedRemoved)} className="h-4 w-4 accent-accent-primary" />
                  <span className="text-text-main">{r.title}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {errorMsg && <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger-text">{errorMsg}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="button" size="sm" disabled={isBusy} onClick={() => void handleApply()}>
            {isBusy ? "Applying..." : "Apply selected changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
