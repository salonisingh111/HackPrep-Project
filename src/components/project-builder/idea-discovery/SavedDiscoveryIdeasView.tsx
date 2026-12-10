"use client";

import Link from "next/link";
import { ArrowRight, BookmarkCheck, Trash2 } from "lucide-react";
import type { SavedDiscoveryIdeaRecord } from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";

interface SavedDiscoveryIdeasViewProps {
  records: SavedDiscoveryIdeaRecord[];
  onDelete: (id: string) => void;
  onStartDiscovery: () => void;
}

export function SavedDiscoveryIdeasView({
  records,
  onDelete,
  onStartDiscovery,
}: SavedDiscoveryIdeasViewProps) {
  if (records.length === 0) {
    return (
      <div className="mx-auto max-w-[700px] rounded-2xl border border-dashed border-border-main bg-bg-card p-10 text-center">
        <BookmarkCheck className="mx-auto mb-3 h-7 w-7 text-accent-primary" aria-hidden="true" />
        <h2 className="text-base font-semibold text-text-main">No saved ideas yet</h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-text-secondary">
          Generate ideas through the 3-step wizard and save favorites to persist them across logins.
        </p>
        <Button type="button" size="sm" className="mt-4" onClick={onStartDiscovery}>
          Start Idea Discovery
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {records.map((rec) => (
        <article
          key={rec.id}
          className="flex flex-col justify-between rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
        >
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-bold text-text-main">{rec.idea.title}</h3>
              <span className="shrink-0 rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-xs font-medium text-accent-primary">
                {rec.idea.difficulty}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-text-secondary">{rec.idea.concept}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {rec.idea.techStack.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-border-main bg-bg-secondary px-2 py-0.5 text-[11px] text-text-secondary"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-2 border-t border-border-main pt-4">
            <button
              type="button"
              onClick={() => onDelete(rec.id)}
              aria-label={`Remove ${rec.idea.title}`}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-text-secondary hover:bg-danger-bg hover:text-danger-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Remove
            </button>
            <Button asChild size="sm">
              <Link href={`/project-builder/validator?ideaId=${encodeURIComponent(rec.id)}`}>
                Validate
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}
