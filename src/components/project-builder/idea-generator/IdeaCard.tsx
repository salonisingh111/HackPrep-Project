"use client";

import * as React from "react";
import {
  Bookmark,
  Check,
  Copy,
  Eye,
  Layers,
  Loader2,
  RefreshCw,
  ScanSearch,
} from "lucide-react";
import type { GeneratedIdea } from "@/lib/project-builder/idea-types";
import { formatIdeaAsText } from "@/lib/project-builder/handoff";
import { Button } from "@/components/ui/button";

interface IdeaCardProps {
  idea: GeneratedIdea;
  isSaved: boolean;
  isSaving: boolean;
  isGeneratingSimilar: boolean;
  onViewDetails: () => void;
  onSave: () => void;
  onAnalyze: () => void;
  onBlueprint: () => void;
  onGenerateSimilar: () => void;
}

export function IdeaCard({
  idea,
  isSaved,
  isSaving,
  isGeneratingSimilar,
  onViewDetails,
  onSave,
  onAnalyze,
  onBlueprint,
  onGenerateSimilar,
}: IdeaCardProps) {
  const [hasCopied, setHasCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatIdeaAsText(idea));
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2000);
    } catch {
      // Clipboard unavailable in restricted contexts.
    }
  };

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#9BEBC7]/18 bg-[#101B16]/90 p-6 backdrop-blur-md transition-all duration-150 hover:border-[#62E6AE]/45">
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-xl font-bold text-[#F4F5F2]">{idea.title}</h3>
            <p className="mt-1 text-sm font-medium text-[#9BEBC7]">{idea.tagline}</p>
          </div>
          <span className="rounded-full border border-[#62E6AE]/30 bg-[#050B09] px-3 py-1 text-xs font-semibold text-[#62E6AE]">
            {idea.difficulty}
          </span>
        </div>

        <div className="space-y-2 text-sm text-[#A5B0AA]">
          <p>
            <strong className="text-[#F4F5F2]">Problem:</strong> {idea.problemStatement}
          </p>
          <p>
            <strong className="text-[#F4F5F2]">Solution:</strong> {idea.proposedSolution}
          </p>
        </div>

        {idea.features.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#A5B0AA]">
              Key Features
            </p>
            <ul className="space-y-1.5 text-sm text-[#A5B0AA]">
              {idea.features.slice(0, 3).map((feature) => (
                <li key={feature}>• {feature}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {idea.techStack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-[#9BEBC7]/15 bg-[#050B09]/85 px-3 py-1 text-sm text-[#F4F5F2]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="rounded-xl border border-[#9BEBC7]/12 bg-[#050B09]/75 p-4 text-sm text-[#A5B0AA]">
          <strong className="text-[#9BEBC7]">MVP Scope:</strong> {idea.mvp}
        </div>
      </div>

      <div className="mt-6 space-y-2.5 border-t border-[#9BEBC7]/12 pt-4">
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="primary" size="sm" onClick={onViewDetails}>
            <Eye className="h-4 w-4" aria-hidden="true" />
            View Full Details
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onSave}
            disabled={isSaved || isSaving}
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : isSaved ? (
              <Check className="h-4 w-4 text-[#62E6AE]" aria-hidden="true" />
            ) : (
              <Bookmark className="h-4 w-4" aria-hidden="true" />
            )}
            {isSaved ? "Saved" : isSaving ? "Saving..." : "Save Idea"}
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={onAnalyze}>
            <ScanSearch className="h-4 w-4 text-[#62E6AE]" aria-hidden="true" />
            Analyze This Idea
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onBlueprint}>
            <Layers className="h-4 w-4 text-[#62E6AE]" aria-hidden="true" />
            Technical Blueprint
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="flex-1"
            onClick={onGenerateSimilar}
            disabled={isGeneratingSimilar}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isGeneratingSimilar ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Generate Similar Idea
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={handleCopy}>
            {hasCopied ? (
              <Check className="h-3.5 w-3.5 text-[#62E6AE]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {hasCopied ? "Copied" : "Copy Details"}
          </Button>
        </div>
      </div>
    </article>
  );
}
