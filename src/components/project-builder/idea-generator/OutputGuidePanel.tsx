"use client";

import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OutputGuidePanelProps {
  isGenerating: boolean;
  loadingStageText: string;
  apiError: string | null;
  generatedCount: number;
  onGenerateAgain: () => void;
}

const OUTPUT_ITEMS = [
  { num: "01", label: "Tailored project ideas" },
  { num: "02", label: "Problem & target audience" },
  { num: "03", label: "Suggested technologies" },
  { num: "04", label: "MVP starting points" },
] as const;

export function OutputGuidePanel({
  isGenerating,
  loadingStageText,
  apiError,
  generatedCount,
  onGenerateAgain,
}: OutputGuidePanelProps) {
  return (
    <aside
      aria-label="Your Output"
      className="rounded-2xl border border-[#9BEBC7]/18 bg-[#101B16]/88 p-6 backdrop-blur-md sm:p-7"
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-[#62E6AE]">
        Your Output
      </p>

      {isGenerating ? (
        <div role="status" aria-live="polite" className="mt-4 space-y-4">
          <h2 className="text-2xl font-bold text-[#F4F5F2]">Generating ideas...</h2>
          <div className="flex items-center gap-3 rounded-xl border border-[#62E6AE]/30 bg-[#050B09]/80 p-4">
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-[#62E6AE]" aria-hidden="true" />
            <p className="text-sm font-medium text-[#F4F5F2]">{loadingStageText}</p>
          </div>
          <p className="text-sm text-[#A5B0AA]">
            This calls Gemini AI securely on the server. Your entered form details remain intact.
          </p>
        </div>
      ) : apiError ? (
        <div role="alert" className="mt-4 space-y-4">
          <h2 className="text-2xl font-bold text-[#F4F5F2]">Unable to generate</h2>
          <div className="flex items-start gap-3 rounded-xl border border-rose-400/35 bg-rose-950/35 p-4 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{apiError}</span>
          </div>
          <p className="text-sm text-[#A5B0AA]">
            Your form inputs are preserved. Fix the issue above and try again.
          </p>
        </div>
      ) : generatedCount > 0 ? (
        <div className="mt-3 space-y-5">
          <div>
            <h2 className="text-2xl font-bold text-[#F4F5F2]">
              {generatedCount} Project Ideas Ready
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A5B0AA]">
              Review your generated concepts below, inspect full details, save your favorites, or
              continue to Idea Analyzer or Technical Blueprint.
            </p>
          </div>

          <Button type="button" onClick={onGenerateAgain} className="w-full">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Generate Again
          </Button>
        </div>
      ) : (
        <div className="mt-3 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-[#F4F5F2]">From context to clarity.</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A5B0AA]">
              Your ideas will appear after you share your interests and skills.
            </p>
          </div>

          <ol className="space-y-3">
            {OUTPUT_ITEMS.map((item) => (
              <li key={item.num} className="flex items-center gap-3 text-sm text-[#A5B0AA]">
                <span className="font-semibold text-[#62E6AE]">{item.num}</span>
                <span>{item.label}</span>
              </li>
            ))}
          </ol>

          <div className="border-t border-[#9BEBC7]/12 pt-5">
            <h3 className="text-sm font-semibold text-[#F4F5F2]">Start with what you know.</h3>
            <p className="mt-1 text-sm leading-relaxed text-[#A5B0AA]">
              You can refine your project as your plan takes shape.
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}
