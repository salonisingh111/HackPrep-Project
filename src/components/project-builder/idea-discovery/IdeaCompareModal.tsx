"use client";

import type { DiscoveryIdea } from "@/lib/idea-discovery/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface IdeaCompareModalProps {
  ideas: DiscoveryIdea[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function IdeaCompareModal({ ideas, isOpen, onOpenChange }: IdeaCompareModalProps) {
  const rows: readonly { label: string; getVal: (i: DiscoveryIdea) => string }[] = [
    { label: "Concept", getVal: (i) => i.concept },
    { label: "Difficulty", getVal: (i) => i.difficulty },
    { label: "Estimated Scope", getVal: (i) => i.scope },
    { label: "Target Users", getVal: (i) => i.targetUsers.join(", ") },
    { label: "Key Features", getVal: (i) => i.keyFeatures.slice(0, 3).join("; ") },
    { label: "Tech Stack", getVal: (i) => i.techStack.join(", ") },
    { label: "Unique Value", getVal: (i) => i.uniqueValue },
    { label: "Technical Challenges", getVal: (i) => i.technicalChallenges.slice(0, 2).join("; ") },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl overflow-x-auto p-6">
        <DialogHeader>
          <DialogTitle>Compare Selected Ideas ({ideas.length})</DialogTitle>
        </DialogHeader>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border-main">
                <th className="w-36 py-2.5 pr-3 font-semibold text-text-muted">Dimension</th>
                {ideas.map((idea) => (
                  <th key={idea.title} className="px-3 py-2.5 font-bold text-text-main">{idea.title}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-main">
              {rows.map((row) => (
                <tr key={row.label}>
                  <td className="py-3 pr-3 align-top font-semibold text-text-main">{row.label}</td>
                  {ideas.map((idea) => (
                    <td key={idea.title} className="px-3 py-3 align-top leading-relaxed text-text-secondary">
                      {row.getVal(idea)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
