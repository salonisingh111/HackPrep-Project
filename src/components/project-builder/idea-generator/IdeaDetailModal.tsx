"use client";

import * as React from "react";
import { Bookmark, Check, Copy, Layers, ScanSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GeneratedIdea } from "@/lib/project-builder/idea-types";
import { formatIdeaAsText } from "@/lib/project-builder/handoff";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface IdeaDetailModalProps {
  idea: GeneratedIdea | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  isSaved: boolean;
  onSave?: () => void;
  onAnalyze: () => void;
  onBlueprint: () => void;
}

type DetailTab = "overview" | "tech" | "mvp";

export function IdeaDetailModal({
  idea,
  isOpen,
  onOpenChange,
  isSaved,
  onSave,
  onAnalyze,
  onBlueprint,
}: IdeaDetailModalProps) {
  const [activeTab, setActiveTab] = React.useState<DetailTab>("overview");
  const [hasCopied, setHasCopied] = React.useState(false);

  React.useEffect(() => {
    setActiveTab("overview");
  }, [idea?.title]);

  if (!idea) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatIdeaAsText(idea));
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2000);
    } catch {
      // Clipboard unavailable.
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <span className="w-fit rounded-full border border-[#62E6AE]/30 bg-[#101B16] px-3 py-1 text-xs font-semibold text-[#62E6AE]">
            {idea.difficulty} · {idea.estimatedScope}
          </span>
          <DialogTitle className="pt-2 text-2xl">{idea.title}</DialogTitle>
          <DialogDescription className="text-[#9BEBC7]">{idea.tagline}</DialogDescription>
        </DialogHeader>

        <div role="tablist" className="mb-4 flex gap-2 border-b border-[#9BEBC7]/12 pb-3">
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "tech", label: "Features & Stack" },
              { id: "mvp", label: "MVP & Roadmap" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "min-h-[44px] rounded-lg px-3.5 text-sm font-semibold transition-colors duration-150",
                activeTab === tab.id
                  ? "bg-[#62E6AE] text-[#050B09]"
                  : "bg-[#101B16] text-[#A5B0AA] hover:text-[#F4F5F2]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <div className="space-y-4 text-sm text-[#A5B0AA]">
            <div>
              <h4 className="font-semibold text-[#F4F5F2]">Problem Statement</h4>
              <p className="mt-1">{idea.problemStatement}</p>
            </div>
            <div>
              <h4 className="font-semibold text-[#F4F5F2]">Proposed Solution</h4>
              <p className="mt-1">{idea.proposedSolution}</p>
            </div>
            <div>
              <h4 className="font-semibold text-[#F4F5F2]">Detailed Project Description</h4>
              <p className="mt-1">{idea.description}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#9BEBC7]/12 bg-[#050B09] p-4">
                <h4 className="font-semibold text-[#F4F5F2]">Target Users</h4>
                <p className="mt-1 text-sm">{idea.targetUsers}</p>
              </div>
              <div className="rounded-xl border border-[#9BEBC7]/12 bg-[#050B09] p-4">
                <h4 className="font-semibold text-[#F4F5F2]">Why This Project Is Useful</h4>
                <p className="mt-1 text-sm">{idea.whyUseful}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "tech" && (
          <div className="space-y-4 text-sm text-[#A5B0AA]">
            <div>
              <h4 className="font-semibold text-[#F4F5F2]">Main Features</h4>
              <ul className="mt-2 space-y-1.5">
                {idea.features.map((f) => (
                  <li key={f}>• {f}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-[#F4F5F2]">Recommended Technology Stack</h4>
              <div className="mt-2 flex flex-wrap gap-2">
                {idea.techStack.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-[#9BEBC7]/15 bg-[#050B09] px-3 py-1 text-xs text-[#F4F5F2]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-[#F4F5F2]">Required Skills</h4>
              <div className="mt-2 flex flex-wrap gap-2">
                {idea.requiredSkills.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-[#62E6AE]/25 bg-[#101B16] px-3 py-1 text-xs text-[#9BEBC7]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "mvp" && (
          <div className="space-y-4 text-sm text-[#A5B0AA]">
            <div className="rounded-xl border border-[#62E6AE]/25 bg-[#050B09] p-4">
              <h4 className="font-semibold text-[#62E6AE]">Suggested MVP</h4>
              <p className="mt-1 text-[#F4F5F2]">{idea.mvp}</p>
            </div>
            <div>
              <h4 className="font-semibold text-[#F4F5F2]">Possible Technical Challenges</h4>
              <ul className="mt-2 space-y-1.5">
                {idea.technicalChallenges.map((c) => (
                  <li key={c}>• {c}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-[#F4F5F2]">Future Improvements</h4>
              <ul className="mt-2 space-y-1.5">
                {idea.futureImprovements.map((imp) => (
                  <li key={imp}>• {imp}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2 border-t border-[#9BEBC7]/12 pt-4">
          {onSave && (
            <Button type="button" size="sm" onClick={onSave} disabled={isSaved}>
              {isSaved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              {isSaved ? "Saved" : "Save Idea"}
            </Button>
          )}
          <Button type="button" variant="secondary" size="sm" onClick={onAnalyze}>
            <ScanSearch className="h-4 w-4 text-[#62E6AE]" />
            Analyze This Idea
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onBlueprint}>
            <Layers className="h-4 w-4 text-[#62E6AE]" />
            Generate Technical Blueprint
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={handleCopy}>
            {hasCopied ? <Check className="h-4 w-4 text-[#62E6AE]" /> : <Copy className="h-4 w-4" />}
            {hasCopied ? "Copied" : "Copy Details"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
