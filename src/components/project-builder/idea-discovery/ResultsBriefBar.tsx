"use client";

import Link from "next/link";
import { ChevronRight, RefreshCw, SlidersHorizontal } from "lucide-react";
import type { IdeaDiscoveryBrief } from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";

interface ResultsBriefBarProps {
  brief: IdeaDiscoveryBrief | null;
  isGenerating: boolean;
  onEditRequirements: () => void;
  onRegenerate: () => void;
}

export function ResultsBriefBar({
  brief,
  isGenerating,
  onEditRequirements,
  onRegenerate,
}: ResultsBriefBarProps) {
  return (
    <div className="space-y-4">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-text-secondary">
        <Link href="/project-builder" className="hover:text-text-main">Project Builder</Link>
        <ChevronRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
        <Link href="/project-builder/idea-generator" className="hover:text-text-main">Idea Discovery</Link>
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
          </div>
          {brief && (
            <p className="text-xs leading-relaxed text-text-secondary">
              <strong className="text-text-main">{brief.domain}</strong> · {brief.difficulty} · {brief.availableTime} · {brief.teamSize} · {brief.preferredTechnologies.join(", ")}
              {brief.additionalRequirements ? ` · Rules: ${brief.additionalRequirements}` : ""}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button type="button" variant="secondary" size="sm" onClick={onEditRequirements} disabled={isGenerating}>
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Edit requirements
          </Button>
          <Button type="button" size="sm" onClick={onRegenerate} disabled={isGenerating || !brief?.domain}>
            <RefreshCw className={`h-4 w-4 ${isGenerating ? "animate-spin" : ""}`} aria-hidden="true" />
            Regenerate
          </Button>
        </div>
      </div>
    </div>
  );
}
