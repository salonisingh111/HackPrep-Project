"use client";

import * as React from "react";
import { FileText, Plus } from "lucide-react";
import type { WorkspaceDocument, WorkspaceDocumentKind } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface DocsSidebarProps {
  documents: WorkspaceDocument[];
  selectedId: string;
  canEdit: boolean;
  onSelect: (id: string) => void;
  onCreate: (kind: WorkspaceDocumentKind, title: string) => Promise<void>;
}

export function DocsSidebar({ documents, selectedId, canEdit, onSelect, onCreate }: DocsSidebarProps) {
  const [newTitle, setNewTitle] = React.useState("");
  const [kind, setKind] = React.useState<WorkspaceDocumentKind>("custom");
  const [isAdding, setIsAdding] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setIsAdding(true);
    await onCreate(kind, newTitle.trim());
    setNewTitle("");
    setKind("custom");
    setIsAdding(false);
  };

  return (
    <aside className="space-y-3 rounded-2xl border border-border-main bg-bg-card p-4 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-text-main">Documents ({documents.length})</h2>
      </div>

      <ul className="space-y-1">
        {documents.map((d, idx) => (
          <li key={d.id} style={{ animationDelay: `${Math.min(idx, 8) * 35}ms` }} className="hp-fade-up">
            <button
              type="button"
              onClick={() => onSelect(d.id)}
              className={cn(
                "flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-xs font-medium transition-colors",
                selectedId === d.id ? "bg-accent-soft text-accent-primary" : "text-text-secondary hover:bg-bg-secondary hover:text-text-main"
              )}
            >
              <span className="inline-flex min-w-0 items-center gap-2">
                <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{d.title}</span>
              </span>
              {d.sourceBlueprintSection && <span className="shrink-0 text-[10px] opacity-75">BP</span>}
            </button>
          </li>
        ))}
      </ul>

      {canEdit && (
        <form onSubmit={handleSubmit} className="space-y-2 border-t border-border-main pt-3 text-xs">
          <select aria-label="Document type" value={kind} onChange={(e) => setKind(e.target.value as WorkspaceDocumentKind)} className="min-h-[38px] w-full rounded-lg border border-border-main bg-input-bg px-2.5 text-text-main">
            <option value="custom">Custom document</option>
            <option value="decision_log">Decision log</option>
            <option value="problem">Problem statement</option>
            <option value="solution">Proposed solution</option>
            <option value="features">Features</option>
            <option value="architecture">Architecture</option>
            <option value="team_responsibilities">Team responsibilities</option>
          </select>
          <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="New document title..." aria-label="New document title" />
          <Button type="submit" size="sm" variant="secondary" disabled={!newTitle.trim() || isAdding} className="w-full">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> {isAdding ? "Creating..." : "New document"}
          </Button>
        </form>
      )}
    </aside>
  );
}
