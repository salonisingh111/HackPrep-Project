"use client";

import { CheckCircle2, Sparkles } from "lucide-react";
import type { BlueprintProjectContext } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";

interface BlueprintImportedCardProps {
  context: BlueprintProjectContext;
  isGenerating: boolean;
  onGenerate: () => void;
}

export function BlueprintImportedCard({
  context,
  isGenerating,
  onGenerate,
}: BlueprintImportedCardProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-bg-card px-5 py-4 shadow-[var(--shadow-card)]">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Project imported · Pre-filled
          </span>
          {context.sourceValidationRevision && (
            <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-xs font-medium text-text-secondary">
              Imported from Validator · Rev {context.sourceValidationRevision}
            </span>
          )}
        </div>
        <p className="text-xs text-text-secondary">
          All details from <strong>{context.projectName}</strong> are filled below. Review or click Generate Blueprint.
        </p>
      </div>

      <Button type="button" disabled={isGenerating} onClick={onGenerate}>
        <Sparkles className="h-4 w-4" aria-hidden="true" /> Generate Blueprint
      </Button>
    </div>
  );
}
