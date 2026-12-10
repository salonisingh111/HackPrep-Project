"use client";

import * as React from "react";
import { ArrowRight, Bookmark, BookmarkCheck, SlidersHorizontal, X } from "lucide-react";
import type { DiscoveryIdea } from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";

interface IdeaDetailDrawerProps {
  idea: DiscoveryIdea | null;
  isSaved: boolean;
  isSaving: boolean;
  onClose: () => void;
  onSave: () => void;
  onEditRequirements: () => void;
  onSendToValidator: () => void;
}

export function IdeaDetailDrawer({
  idea,
  isSaved,
  isSaving,
  onClose,
  onSave,
  onEditRequirements,
  onSendToValidator,
}: IdeaDetailDrawerProps) {
  React.useEffect(() => {
    if (!idea) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [idea, onClose]);

  if (!idea) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div onClick={onClose} className="fixed inset-0 bg-black/45 backdrop-blur-xs" aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={idea.title}
        className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-border-main bg-bg-card shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-border-main px-6 py-5">
          <div>
            <span className="inline-block rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-xs font-medium text-accent-primary">
              {idea.difficulty} · {idea.scope}
            </span>
            <h2 className="mt-2 text-xl font-bold text-text-main">{idea.title}</h2>
          </div>
          <button
            type="button"
            aria-label="Close full details"
            onClick={onClose}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-text-secondary hover:bg-bg-elevated hover:text-text-main"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-sm">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Overview</h3>
            <p className="mt-1 leading-relaxed text-text-main">{idea.concept}</p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Problem Statement</h3>
            <p className="mt-1 leading-relaxed text-text-secondary">{idea.problem}</p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Proposed Solution</h3>
            <p className="mt-1 leading-relaxed text-text-secondary">{idea.solution}</p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Target Users</h3>
            <p className="mt-1 text-text-secondary">{idea.targetUsers.join(", ")}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border-main bg-bg-secondary p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Core Features</h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-text-secondary">
                {idea.keyFeatures.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>
            <div className="rounded-xl border border-border-main bg-bg-secondary p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Optional Features</h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-text-secondary">
                {(idea.optionalFeatures.length > 0 ? idea.optionalFeatures : ["Future polish items defined after MVP"]).map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Tech Stack</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {idea.techStack.map((t) => (
                <span key={t} className="rounded-md border border-border-main bg-bg-secondary px-2.5 py-1 text-xs text-text-main">{t}</span>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Unique Selling Point</h3>
            <p className="mt-1 text-text-secondary">{idea.uniqueValue}</p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Potential Technical Challenges</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-text-secondary">
              {idea.technicalChallenges.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </div>
          <div className="rounded-xl border border-accent-primary/30 bg-accent-soft p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-accent-primary">Why this fits your requirements</h3>
            <p className="mt-1 text-xs leading-relaxed text-text-main">{idea.relevanceReason}</p>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border-main bg-bg-secondary px-6 py-4">
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="secondary" disabled={isSaved || isSaving} onClick={onSave}>
              {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              {isSaved ? "Saved" : "Save Idea"}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onEditRequirements}>
              <SlidersHorizontal className="h-4 w-4" />
              Edit Requirements
            </Button>
          </div>
          <Button type="button" size="sm" onClick={onSendToValidator}>
            Send to Project Validator
            <ArrowRight className="h-4 w-4" />
          </Button>
        </footer>
      </aside>
    </div>
  );
}
