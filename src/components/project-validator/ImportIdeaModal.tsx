"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Search, Sparkles, X } from "lucide-react";
import type { ImportableDiscoveryIdea } from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ImportIdeaModalProps {
  isOpen: boolean;
  ideas: ImportableDiscoveryIdea[];
  onSelect: (idea: ImportableDiscoveryIdea) => void;
  onClose: () => void;
}

export function ImportIdeaModal({ isOpen, ideas, onSelect, onClose }: ImportIdeaModalProps) {
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const filtered = q
    ? ideas.filter(
        (i) =>
          i.projectName.toLowerCase().includes(q) ||
          i.projectDomain.toLowerCase().includes(q) ||
          i.problemStatement.toLowerCase().includes(q)
      )
    : ideas;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-idea-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs transition-opacity duration-300"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-start justify-between gap-3 border-b border-border-main pb-4">
          <div>
            <h2 id="import-idea-title" className="text-lg font-bold text-text-main">
              Import from Idea Discovery
            </h2>
            <p className="mt-1 text-xs text-text-secondary">
              Pick a saved or recently generated idea to pre-fill the validator form.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main text-text-secondary transition-colors duration-150 hover:border-accent-primary/45 hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="relative my-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved or discovered ideas..."
            aria-label="Search ideas"
            className="pl-10"
          />
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
          {filtered.length > 0 ? (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                className="flex min-h-[44px] w-full flex-col gap-1.5 rounded-xl border border-border-main bg-bg-secondary/60 p-4 text-left transition-all duration-150 hover:border-accent-primary/50 hover:bg-bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-text-main">{item.projectName}</span>
                  <span className="rounded-full border border-border-main bg-bg-card px-2.5 py-0.5 text-[11px] font-medium text-accent-primary">
                    {item.sourceLabel}
                  </span>
                </div>
                <p className="line-clamp-2 text-xs text-text-secondary">
                  {item.problemStatement || item.proposedSolution}
                </p>
                <div className="flex flex-wrap gap-2 text-[11px] text-text-muted">
                  {item.projectDomain && <span>Domain: {item.projectDomain}</span>}
                  {item.preferredStack && <span>Stack: {item.preferredStack}</span>}
                </div>
              </button>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-border-main bg-bg-secondary/50 p-8 text-center">
              <Sparkles className="mx-auto mb-2 h-6 w-6 text-accent-primary" aria-hidden="true" />
              <p className="text-sm font-semibold text-text-main">No matching Idea Discovery ideas</p>
              <p className="mt-1 text-xs text-text-muted">
                Generate or save an idea in Idea Discovery first, then import it here.
              </p>
              <Button asChild size="sm" className="mt-4">
                <Link href="/project-builder/idea-generator">
                  Open Idea Discovery <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
