"use client";

import * as React from "react";
import { RotateCcw, X } from "lucide-react";
import type { WorkspaceDocumentVersion, WorkspaceMember } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";

interface DocVersionsDrawerProps {
  isOpen: boolean;
  docTitle: string;
  versions: WorkspaceDocumentVersion[];
  members: WorkspaceMember[];
  canEdit: boolean;
  onClose: () => void;
  onRestore: (version: WorkspaceDocumentVersion) => Promise<void>;
}

export function DocVersionsDrawer({
  isOpen, docTitle, versions, members, canEdit, onClose, onRestore,
}: DocVersionsDrawerProps) {
  const [selectedId, setSelectedId] = React.useState(versions[0]?.id ?? "");
  const [isBusy, setIsBusy] = React.useState(false);

  React.useEffect(() => {
    if (isOpen && versions[0]?.id) setSelectedId(versions[0].id);
  }, [isOpen, versions]);

  if (!isOpen) return null;

  const selected = versions.find((v) => v.id === selectedId) ?? versions[0] ?? null;
  const authorName = (uid: string) => members.find((m) => m.userId === uid)?.fullName ?? "Teammate";

  const handleRestore = async () => {
    if (!selected) return;
    setIsBusy(true);
    await onRestore(selected);
    setIsBusy(false);
    onClose();
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="doc-hist-title" className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="hp-drawer-slide flex h-full w-full max-w-xl flex-col gap-4 border-l border-border-main bg-bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-main pb-3">
          <div>
            <h2 id="doc-hist-title" className="text-base font-bold text-text-main">Version history</h2>
            <p className="text-xs text-text-secondary">{docTitle} ({versions.length} versions)</p>
          </div>
          <button type="button" aria-label="Close history" onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {versions.length === 0 ? (
          <p className="py-10 text-center text-xs text-text-secondary">No saved versions yet.</p>
        ) : (
          <div className="grid min-h-0 flex-1 gap-4 sm:grid-cols-[200px_1fr]">
            <ul className="space-y-1.5 overflow-y-auto pr-1 text-xs">
              {versions.map((v) => (
                <li key={v.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(v.id)}
                    className={`w-full rounded-xl border p-2.5 text-left transition-colors ${selected?.id === v.id ? "border-accent-primary bg-accent-soft text-accent-primary" : "border-border-main bg-bg-secondary/60 text-text-main hover:bg-bg-secondary"}`}
                  >
                    <p className="font-semibold">{authorName(v.savedBy)}</p>
                    <p className="text-[11px] text-text-muted">{new Date(v.savedAt).toLocaleString()}</p>
                  </button>
                </li>
              ))}
            </ul>

            {selected && (
              <div className="flex min-h-0 flex-col justify-between gap-3 rounded-xl border border-border-main bg-bg-secondary/50 p-4">
                <pre className="flex-1 overflow-y-auto whitespace-pre-wrap font-mono text-xs text-text-main">
                  {selected.content}
                </pre>
                {canEdit && (
                  <div className="flex justify-end border-t border-border-main pt-3">
                    <Button type="button" size="sm" disabled={isBusy} onClick={() => void handleRestore()}>
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> {isBusy ? "Restoring..." : "Restore as new version"}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
