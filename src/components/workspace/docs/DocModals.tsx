"use client";

import * as React from "react";
import { GitCompareArrows, Send, X } from "lucide-react";
import type { WorkspaceDocument, WorkspaceSubmissionItem } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";

export function DocConflictModal({
  isOpen, actorName, localContent, remoteContent, onKeepMine, onUseRemote, onClose,
}: {
  isOpen: boolean; actorName: string; localContent: string; remoteContent: string;
  onKeepMine: () => void; onUseRemote: () => void; onClose: () => void;
}) {
  if (!isOpen) return null;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="doc-conflict-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="max-h-[85vh] w-full max-w-3xl space-y-4 overflow-y-auto rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-border-main pb-3">
          <h2 id="doc-conflict-title" className="text-base font-bold text-text-main">Review changes from {actorName}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-main"><X className="h-4 w-4" /></button>
        </div>
        <div className="grid gap-4 text-xs sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="font-bold text-text-main">Your unsaved draft</p>
            <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-xl border border-border-main bg-bg-secondary/60 p-3 font-mono">{localContent}</pre>
          </div>
          <div className="space-y-1.5">
            <p className="font-bold text-accent-primary">Latest saved by {actorName}</p>
            <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-xl border border-accent-primary/40 bg-accent-soft/30 p-3 font-mono">{remoteContent}</pre>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={onKeepMine}>Keep my edits</Button>
          <Button type="button" size="sm" onClick={onUseRemote}>Use latest saved</Button>
        </div>
      </div>
    </div>
  );
}

export function DocBlueprintCompareModal({
  isOpen, doc, blueprintText, canEdit, onApply, onClose,
}: {
  isOpen: boolean; doc: WorkspaceDocument | null; blueprintText: string; canEdit: boolean;
  onApply: () => void; onClose: () => void;
}) {
  if (!isOpen || !doc) return null;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="doc-bp-compare" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="max-h-[85vh] w-full max-w-3xl space-y-4 overflow-y-auto rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-border-main pb-3">
          <h2 id="doc-bp-compare" className="flex items-center gap-2 text-base font-bold text-text-main">
            <GitCompareArrows className="h-4 w-4 text-accent-primary" /> Compare with Blueprint: {doc.title}
          </h2>
          <button type="button" aria-label="Close" onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-main"><X className="h-4 w-4" /></button>
        </div>
        <div className="grid gap-4 text-xs sm:grid-cols-2">
          <div className="space-y-1">
            <p className="font-bold text-text-main">Current workspace document</p>
            <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-xl border border-border-main bg-bg-secondary/60 p-3 font-mono">{doc.content}</pre>
          </div>
          <div className="space-y-1">
            <p className="font-bold text-accent-primary">Latest blueprint section</p>
            <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-xl border border-accent-primary/40 bg-accent-soft/30 p-3 font-mono">{blueprintText}</pre>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>Close</Button>
          {canEdit && <Button type="button" size="sm" onClick={onApply}>Apply to document</Button>}
        </div>
      </div>
    </div>
  );
}

export function DocSubmissionModal({
  isOpen, docTitle, submissionItems, onConfirm, onClose,
}: {
  isOpen: boolean; docTitle: string; submissionItems: WorkspaceSubmissionItem[];
  onConfirm: (submissionItemId: string, markReady: boolean) => Promise<void>; onClose: () => void;
}) {
  const [itemId, setItemId] = React.useState(submissionItems[0]?.id ?? "");
  const [markReady, setMarkReady] = React.useState(true);
  const [isBusy, setIsBusy] = React.useState(false);

  React.useEffect(() => {
    if (isOpen && !itemId && submissionItems[0]?.id) setItemId(submissionItems[0].id);
  }, [isOpen, itemId, submissionItems]);

  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="doc-sub-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-border-main pb-3">
          <h2 id="doc-sub-title" className="flex items-center gap-2 text-base font-bold text-text-main"><Send className="h-4 w-4 text-accent-primary" /> Add to submission</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-main"><X className="h-4 w-4" /></button>
        </div>
        <div className="space-y-3 text-xs">
          <p className="text-text-secondary">Link <strong>{docTitle}</strong> to a hackathon submission checklist item:</p>
          <select aria-label="Submission item" value={itemId} onChange={(e) => setItemId(e.target.value)} className="min-h-[42px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-text-main">
            {submissionItems.map((s) => <option key={s.id} value={s.id}>{s.groupName}: {s.title}</option>)}
          </select>
          <label className="flex cursor-pointer items-center gap-2 font-medium text-text-main">
            <input type="checkbox" checked={markReady} onChange={(e) => setMarkReady(e.target.checked)} className="h-4 w-4 accent-accent-primary" />
            Mark item as Ready
          </label>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="button" size="sm" disabled={!itemId || isBusy} onClick={async () => { setIsBusy(true); await onConfirm(itemId, markReady); setIsBusy(false); onClose(); }}>
            {isBusy ? "Linking..." : "Link item"}
          </Button>
        </div>
      </div>
    </div>
  );
}
