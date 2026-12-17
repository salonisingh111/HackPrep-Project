"use client";

import Link from "next/link";
import { Bookmark, ChevronRight, RefreshCw, SlidersHorizontal } from "lucide-react";
import {
  type DiscoveryRateLimitMeta,
  type IdeaDiscoveryBrief,
  resolveEffectiveDomain,
  resolveEffectiveTime,
} from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";

interface ResultsBriefBarProps {
  brief: IdeaDiscoveryBrief | null;
  rateLimit?: DiscoveryRateLimitMeta | null;
  savedCount: number;
  isGenerating: boolean;
  onEditRequirements: () => void;
  onRegenerate: () => void;
}

export function ResultsBriefBar({
  brief,
  rateLimit,
  savedCount,
  isGenerating,
  onEditRequirements,
  onRegenerate,
}: ResultsBriefBarProps) {
  const domainLabel = brief ? resolveEffectiveDomain(brief) || brief.domain : "";
  const timeLabel = brief ? resolveEffectiveTime(brief) || brief.availableTime : "";

  return (
    <div className="space-y-4">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-text-secondary">
        <span>Project Builder</span>
        <ChevronRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
        <Link href="/project-builder/idea-generator" className="hover:text-text-main">
          Idea Discovery
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
        <span className="font-semibold text-text-main">Results</span>
      </nav>

      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border-main bg-bg-card p-5 shadow-[var(--shadow-card)] lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-text-main sm:text-2xl">Discovered Project Ideas</h1>
            <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
              AI-generated suggestions, not verified facts.
            </span>
            {rateLimit && (
              <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-[11px] text-text-muted">
                Window quota: {rateLimit.remaining}/{rateLimit.limit} left
              </span>
            )}
          </div>
          {brief && (
            <p className="text-xs leading-relaxed text-text-secondary">
              <strong className="text-text-main">{domainLabel}</strong> · {brief.projectPurpose} ·{" "}
              {brief.difficulty} · {timeLabel} · {brief.teamSize} · {brief.preferredTechnologies.join(", ")}
              {brief.additionalRequirements ? ` · Rules: ${brief.additionalRequirements}` : ""}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button asChild type="button" variant="secondary" size="sm">
            <Link href="/project-builder/idea-generator?tab=saved">
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              Saved Ideas ({savedCount})
            </Link>
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onEditRequirements} disabled={isGenerating}>
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Edit requirements
          </Button>
          <Button type="button" size="sm" onClick={onRegenerate} disabled={isGenerating || !domainLabel}>
            <RefreshCw className={`h-4 w-4 ${isGenerating ? "animate-spin" : ""}`} aria-hidden="true" />
            Regenerate
          </Button>
        </div>
      </div>
    </div>
  );
}
