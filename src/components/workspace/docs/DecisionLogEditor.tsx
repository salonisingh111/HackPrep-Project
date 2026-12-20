"use client";

import * as React from "react";
import { Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type DecisionEntry, parseDecisionEntries, serializeDecisionEntries } from "./docs-utils";

interface DecisionLogEditorProps {
  content: string;
  currentAuthor: string;
  canEdit: boolean;
  onChangeContent: (nextContent: string) => void;
}

export function DecisionLogEditor({ content, currentAuthor, canEdit, onChangeContent }: DecisionLogEditorProps) {
  const entries = React.useMemo(() => parseDecisionEntries(content), [content]);
  const [decision, setDecision] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [editId, setEditId] = React.useState<string | null>(null);
  const [editDecision, setEditDecision] = React.useState("");
  const [editReason, setEditReason] = React.useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!decision.trim() || !reason.trim()) return;
    const next: DecisionEntry = {
      id: `dec-${Date.now()}`,
      decision: decision.trim(),
      reason: reason.trim(),
      date: new Date().toISOString().slice(0, 10),
      author: currentAuthor,
    };
    onChangeContent(serializeDecisionEntries([next, ...entries]));
    setDecision("");
    setReason("");
  };

  const handleSaveEdit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!editDecision.trim() || !editReason.trim()) return;
    const updated = entries.map((en) =>
      en.id === id ? { ...en, decision: editDecision.trim(), reason: editReason.trim() } : en
    );
    onChangeContent(serializeDecisionEntries(updated));
    setEditId(null);
  };

  return (
    <div className="space-y-4 text-xs">
      {canEdit && (
        <form onSubmit={handleAdd} className="grid gap-2 rounded-xl border border-border-main bg-bg-secondary/50 p-3 sm:grid-cols-[1fr_1fr_auto]">
          <Input value={decision} onChange={(e) => setDecision(e.target.value)} placeholder="Decision made..." aria-label="Decision" required />
          <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why / tradeoff..." aria-label="Reason" required />
          <Button type="submit" size="sm" disabled={!decision.trim() || !reason.trim()}><Plus className="h-3.5 w-3.5" /> Add entry</Button>
        </form>
      )}

      {entries.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-main p-8 text-center text-text-secondary">
          No architecture or scope decisions logged yet. Add your first decision above.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {entries.map((entry) => (
            <li key={entry.id} className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5">
              {editId === entry.id ? (
                <form onSubmit={(e) => handleSaveEdit(e, entry.id)} className="space-y-2">
                  <Input value={editDecision} onChange={(e) => setEditDecision(e.target.value)} aria-label="Edit decision" required />
                  <Input value={editReason} onChange={(e) => setEditReason(e.target.value)} aria-label="Edit reason" required />
                  <div className="flex gap-2">
                    <Button type="submit" size="sm">Save</Button>
                    <Button type="button" size="sm" variant="secondary" onClick={() => setEditId(null)}>Cancel</Button>
                  </div>
                </form>
              ) : (
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <p className="font-bold text-text-main">{entry.decision}</p>
                    <p className="text-text-secondary">{entry.reason}</p>
                    <p className="text-[11px] text-text-muted">{entry.date} · {entry.author}</p>
                  </div>
                  {canEdit && (
                    <button type="button" aria-label={`Edit decision ${entry.decision}`} onClick={() => { setEditId(entry.id); setEditDecision(entry.decision); setEditReason(entry.reason); }} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:text-text-main">
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
