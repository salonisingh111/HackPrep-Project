"use client";

import type { DiscoveryIdea } from "@/lib/idea-discovery/types";
import { cn } from "@/lib/utils";
import { IdeaCardActions } from "./IdeaCardActions";

interface DiscoveryIdeaCardProps {
  idea: DiscoveryIdea;
  domainLabel?: string;
  index: number;
  isSaved: boolean;
  isSaving: boolean;
  isCompared: boolean;
  isBusyAction: boolean;
  validatorId: string | null;
  onViewDetails: () => void;
  onSave: () => void;
  onToggleCompare: () => void;
  onMoreLikeThis: () => void;
  onReplace: () => void;
  onSendToValidator: () => void;
}

export function DiscoveryIdeaCard({
  idea,
  domainLabel,
  index,
  isSaved,
  isSaving,
  isCompared,
  isBusyAction,
  validatorId,
  onViewDetails,
  onSave,
  onToggleCompare,
  onMoreLikeThis,
  onReplace,
  onSendToValidator,
}: DiscoveryIdeaCardProps) {
  return (
    <article
      style={{ animationDelay: `${Math.min(index * 60, 240)}ms` }}
      className={cn(
        "hp-fade-up flex flex-col justify-between rounded-2xl border bg-bg-card p-6 shadow-[var(--shadow-card)] transition-colors duration-150",
        isCompared ? "border-accent-primary" : "border-border-main hover:border-accent-primary/45"
      )}
    >
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="rounded-full border border-border-main bg-bg-secondary px-2 py-0.5 font-medium text-text-secondary">
            {domainLabel || idea.domain || "Project"}
          </span>
          <span className="rounded-full border border-border-main bg-bg-secondary px-2 py-0.5 font-semibold text-accent-primary">
            {idea.difficulty}
          </span>
          <span className="rounded-full border border-border-main bg-bg-secondary px-2 py-0.5 text-text-secondary">
            {idea.estimatedTime}
          </span>
          <span className="rounded-full border border-border-main bg-bg-card px-2 py-0.5 text-text-muted">Generated</span>
          {isSaved && (
            <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-2 py-0.5 font-semibold text-accent-primary">Saved</span>
          )}
          {isCompared && (
            <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-2 py-0.5 font-semibold text-accent-primary">In Comparison</span>
          )}
          {validatorId && (
            <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-2 py-0.5 font-semibold text-accent-primary">Sent to Validator</span>
          )}
        </div>

        <h2 className="text-base font-bold leading-snug text-text-main">{idea.title}</h2>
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
            <p className="font-semibold text-text-main">Core Features</p>
            <p className="line-clamp-2 text-text-secondary">{idea.keyFeatures.slice(0, 3).join(" · ")}</p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-lg bg-bg-secondary p-2">
              <p className="font-semibold text-text-main">Estimated Scope</p>
              <p className="line-clamp-2 text-[11px] text-text-secondary">{idea.scope}</p>
            </div>
            <div className="rounded-lg bg-bg-secondary p-2">
              <p className="font-semibold text-text-main">Unique Value</p>
              <p className="line-clamp-2 text-[11px] text-text-secondary">{idea.uniqueValue}</p>
            </div>
          </div>
          <div>
            <p className="font-semibold text-text-main">Feasibility</p>
            <p className="line-clamp-2 text-text-secondary">{idea.feasibilitySummary}</p>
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

      <IdeaCardActions
        idea={idea}
        domainLabel={domainLabel}
        isSaved={isSaved}
        isSaving={isSaving}
        isCompared={isCompared}
        isBusyAction={isBusyAction}
        onViewDetails={onViewDetails}
        onSave={onSave}
        onToggleCompare={onToggleCompare}
        onMoreLikeThis={onMoreLikeThis}
        onReplace={onReplace}
        onSendToValidator={onSendToValidator}
      />
    </article>
  );
}
