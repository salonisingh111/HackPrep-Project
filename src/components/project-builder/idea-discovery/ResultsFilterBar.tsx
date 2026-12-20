"use client";

import { BookmarkCheck, Scale, Search, Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ResultsFilterBarProps {
  searchQuery: string;
  difficultyFilter: string;
  techFilter: string;
  savedFilter: string;
  sortBy: string;
  availableTechs: string[];
  compareCount: number;
  toastUndo: { id: string; title: string } | null;
  onSearchChange: (v: string) => void;
  onDifficultyChange: (v: string) => void;
  onTechChange: (v: string) => void;
  onSavedFilterChange: (v: string) => void;
  onSortChange: (v: string) => void;
  onOpenCompare: () => void;
  onClearCompare: () => void;
  onUndoSave: () => void;
  onDismissToast: () => void;
}

export function ResultsFilterBar(props: ResultsFilterBarProps) {
  return (
    <>
      {props.toastUndo && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent-primary/40 bg-accent-soft px-4 py-3 text-xs text-text-main">
          <span className="inline-flex items-center gap-2 font-medium">
            <BookmarkCheck className="h-4 w-4 text-accent-primary" aria-hidden="true" />
            Saved <strong>{props.toastUndo.title}</strong> to your account.
          </span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={props.onUndoSave} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-border-main bg-bg-card px-2.5 font-semibold text-accent-primary hover:border-accent-primary">
              <Undo2 className="h-3.5 w-3.5" /> Undo
            </button>
            <button type="button" aria-label="Dismiss notice" onClick={props.onDismissToast} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary hover:text-text-main">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-[1fr_150px_160px_150px_150px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <Input
            value={props.searchQuery}
            onChange={(e) => props.onSearchChange(e.target.value)}
            aria-label="Search discovered ideas"
            placeholder="Search by title, problem, or stack..."
            className="pl-9"
          />
        </div>
        <select value={props.difficultyFilter} onChange={(e) => props.onDifficultyChange(e.target.value)} aria-label="Filter by difficulty" className="h-11 rounded-xl border border-border-main bg-input-bg px-3 text-sm text-text-main">
          <option value="All">All Difficulties</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
        <select value={props.techFilter} onChange={(e) => props.onTechChange(e.target.value)} aria-label="Filter by technology" className="h-11 rounded-xl border border-border-main bg-input-bg px-3 text-sm text-text-main">
          <option value="All">All Technologies</option>
          {props.availableTechs.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select value={props.savedFilter} onChange={(e) => props.onSavedFilterChange(e.target.value)} aria-label="Filter by saved status" className="h-11 rounded-xl border border-border-main bg-input-bg px-3 text-sm text-text-main">
          <option value="all">All Status</option>
          <option value="saved">Saved Only</option>
          <option value="unsaved">Unsaved Only</option>
        </select>
        <select value={props.sortBy} onChange={(e) => props.onSortChange(e.target.value)} aria-label="Sort ideas" className="h-11 rounded-xl border border-border-main bg-input-bg px-3 text-sm text-text-main">
          <option value="relevance">Sort: Relevance</option>
          <option value="title">Sort: Title (A–Z)</option>
        </select>
      </div>

      {props.compareCount > 0 && (
        <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent-primary/35 bg-accent-soft px-4 py-2.5 text-xs shadow-md backdrop-blur-md">
          <span className="font-medium text-text-main">
            {props.compareCount} of 3 ideas selected for comparison
            {props.compareCount === 1 ? " — select 1 more to compare" : ""}
          </span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={props.onClearCompare} className="rounded-lg px-2.5 py-1 font-medium text-text-secondary hover:text-text-main">
              Clear
            </button>
            <Button type="button" size="sm" disabled={props.compareCount < 2} onClick={props.onOpenCompare}>
              <Scale className="h-4 w-4" aria-hidden="true" />
              Compare Now ({props.compareCount})
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
