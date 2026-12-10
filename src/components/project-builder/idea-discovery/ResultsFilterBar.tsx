"use client";

import { BookmarkCheck, Scale, Search, Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ResultsFilterBarProps {
  searchQuery: string;
  difficultyFilter: string;
  sortBy: string;
  compareCount: number;
  toastUndo: { id: string; title: string } | null;
  onSearchChange: (v: string) => void;
  onDifficultyChange: (v: string) => void;
  onSortChange: (v: string) => void;
  onOpenCompare: () => void;
  onUndoSave: () => void;
  onDismissToast: () => void;
}

export function ResultsFilterBar({
  searchQuery,
  difficultyFilter,
  sortBy,
  compareCount,
  toastUndo,
  onSearchChange,
  onDifficultyChange,
  onSortChange,
  onOpenCompare,
  onUndoSave,
  onDismissToast,
}: ResultsFilterBarProps) {
  return (
    <>
      {toastUndo && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent-primary/40 bg-accent-soft px-4 py-3 text-xs text-text-main">
          <span className="inline-flex items-center gap-2 font-medium">
            <BookmarkCheck className="h-4 w-4 text-accent-primary" aria-hidden="true" />
            Saved <strong>{toastUndo.title}</strong> to your account.
          </span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onUndoSave} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-border-main bg-bg-card px-2.5 font-semibold text-accent-primary hover:border-accent-primary">
              <Undo2 className="h-3.5 w-3.5" /> Undo
            </button>
            <button type="button" aria-label="Dismiss notice" onClick={onDismissToast} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary hover:text-text-main">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-[1fr_180px_180px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <Input value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} aria-label="Search discovered ideas" placeholder="Search ideas by title, problem, or stack..." className="pl-9" />
        </div>
        <select value={difficultyFilter} onChange={(e) => onDifficultyChange(e.target.value)} aria-label="Filter by difficulty" className="h-11 rounded-xl border border-border-main bg-input-bg px-3 text-sm text-text-main">
          <option value="All">All Difficulties</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
        <select value={sortBy} onChange={(e) => onSortChange(e.target.value)} aria-label="Sort ideas" className="h-11 rounded-xl border border-border-main bg-input-bg px-3 text-sm text-text-main">
          <option value="relevance">Sort: Relevance</option>
          <option value="title">Sort: Title (A–Z)</option>
        </select>
      </div>

      {compareCount >= 2 && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border-main bg-bg-secondary px-4 py-2.5 text-xs">
          <span className="font-medium text-text-main">{compareCount} ideas selected for comparison</span>
          <Button type="button" size="sm" onClick={onOpenCompare}>
            <Scale className="h-4 w-4" aria-hidden="true" />
            Compare Selected
          </Button>
        </div>
      )}
    </>
  );
}
