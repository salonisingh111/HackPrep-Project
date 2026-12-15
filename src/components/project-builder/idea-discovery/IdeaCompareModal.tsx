"use client";

import type { DiscoveryIdea } from "@/lib/idea-discovery/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface IdeaCompareModalProps {
  ideas: DiscoveryIdea[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function IdeaCompareModal({ ideas, isOpen, onOpenChange }: IdeaCompareModalProps) {
  const dimensions: readonly { label: string; getVal: (i: DiscoveryIdea) => string }[] = [
    { label: "Problem Being Solved", getVal: (i) => i.problem },
    { label: "Proposed Solution", getVal: (i) => i.solution },
    { label: "Core Features", getVal: (i) => i.keyFeatures.slice(0, 4).join(" · ") },
    { label: "Technical Complexity", getVal: (i) => i.difficulty },
    { label: "Required Skills", getVal: (i) => i.requiredSkills.join(", ") },
    { label: "Development Time", getVal: (i) => i.estimatedTime },
    { label: "Team Suitability", getVal: (i) => `${i.targetUsers.join(", ")} — ${i.relevanceReason}` },
    { label: "Technology Stack", getVal: (i) => i.techStack.join(", ") },
    { label: "Feasibility", getVal: (i) => i.feasibilitySummary },
    { label: "Unique Value", getVal: (i) => i.uniqueValue },
    { label: "MVP Scope", getVal: (i) => `${i.scope} — ${i.mvpRecommendation}` },
  ];

  const colClass =
    ideas.length === 3 ? "grid-cols-1 lg:grid-cols-3" : "grid-cols-1 md:grid-cols-2";

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] max-w-5xl overflow-y-auto p-6">
        <DialogHeader>
          <DialogTitle>Compare Selected Ideas ({ideas.length})</DialogTitle>
        </DialogHeader>

        <div className="space-y-3 pt-2">
          {dimensions.map((dim) => (
            <section
              key={dim.label}
              className="rounded-xl border border-border-main bg-bg-secondary/60 p-4"
            >
              <h3 className="text-xs font-bold uppercase tracking-wider text-accent-primary">
                {dim.label}
              </h3>
              <div className={`mt-2.5 grid gap-3 ${colClass}`}>
                {ideas.map((idea) => (
                  <div
                    key={`${dim.label}-${idea.title}`}
                    className="rounded-lg border border-border-main bg-bg-card p-3 text-xs"
                  >
                    <p className="font-bold text-text-main">{idea.title}</p>
                    <p className="mt-1 leading-relaxed text-text-secondary">{dim.getVal(idea)}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
