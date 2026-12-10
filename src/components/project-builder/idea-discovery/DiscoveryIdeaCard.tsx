"use client";

import { ArrowRight, Bookmark, BookmarkCheck, Eye, Scale } from "lucide-react";
import type { DiscoveryIdea } from "@/lib/idea-discovery/types";
import { cn } from "@/lib/utils";

interface DiscoveryIdeaCardProps {
  idea: DiscoveryIdea;
  index: number;
  isSaved: boolean;
  isSaving: boolean;
  isCompared: boolean;
  onViewDetails: () => void;
  onSave: () => void;
  onToggleCompare: () => void;
  onSendToValidator: () => void;
}

export function DiscoveryIdeaCard({
  idea,
  index,
  isSaved,
  isSaving,
  isCompared,
  onViewDetails,
  onSave,
  onToggleCompare,
  onSendToValidator,
}: DiscoveryIdeaCardProps) {
  return (
    <article
      style={{ animationDelay: `${Math.min(index * 60, 240)}ms` }}
      className="hp-fade-up flex flex-col justify-between rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] transition-colors duration-150 hover:border-accent-primary/45"
    >
      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-base font-bold leading-snug text-text-main">{idea.title}</h2>
          <span className="shrink-0 rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-accent-primary">
            {idea.difficulty}
          </span>
        </div>

        <p className="text-xs font-medium leading-relaxed text-text-main">{idea.concept}</p>

        <div className="space-y-2 border-t border-border-main pt-3 text-xs">
          <div>
            <p className="font-semibold text-text-main">Problem</p>
            <p className="line-clamp-2 text-text-secondary">{idea.problem}</p>
          </div>
          <div>
            <p className="font-semibold text-text-main">Proposed Solution</p>
            <p className="line-clamp-2 text-text-secondary">{idea.solution}</p>
          </div>
          <div>
            <p className="font-semibold text-text-main">Target Users</p>
            <p className="truncate text-text-secondary">{idea.targetUsers.join(", ")}</p>
          </div>
          <div>
            <p className="font-semibold text-text-main">Key Features</p>
            <p className="line-clamp-2 text-text-secondary">{idea.keyFeatures.slice(0, 3).join(" · ")}</p>
          </div>
          <div>
            <p className="font-semibold text-text-main">Estimated Scope &amp; Unique Value</p>
            <p className="line-clamp-2 text-text-secondary">{idea.scope} — {idea.uniqueValue}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {idea.techStack.slice(0, 5).map((tech) => (
            <span key={tech} className="rounded-md border border-border-main bg-bg-secondary px-2 py-0.5 text-[11px] text-text-secondary">
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-2 border-t border-border-main pt-4">
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={onViewDetails}
            className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg border border-border-main bg-bg-secondary px-2 text-xs font-medium text-text-main transition-colors duration-150 hover:border-accent-primary/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Details
          </button>

          <button
            type="button"
            disabled={isSaving || isSaved}
            onClick={onSave}
            className={cn(
              "inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg border px-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
              isSaved
                ? "border-accent-primary/40 bg-accent-soft text-accent-primary"
                : "border-border-main bg-bg-secondary text-text-main hover:border-accent-primary/45"
            )}
          >
            {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" /> : <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />}
            {isSaved ? "Saved" : isSaving ? "Saving" : "Save"}
          </button>

          <button
            type="button"
            aria-pressed={isCompared}
            onClick={onToggleCompare}
            className={cn(
              "inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg border px-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
              isCompared
                ? "border-accent-primary bg-accent-soft text-accent-primary"
                : "border-border-main bg-bg-secondary text-text-main hover:border-accent-primary/45"
            )}
          >
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            Compare
          </button>
        </div>

        <button
          type="button"
          onClick={onSendToValidator}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-accent-primary px-3 text-xs font-semibold text-accent-primary-fg transition-colors duration-150 hover:bg-accent-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          Continue to Project Validator
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
