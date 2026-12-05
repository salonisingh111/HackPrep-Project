"use client";

import * as React from "react";
import { readIdeaHandoff, type IdeaHandoffPayload } from "@/lib/project-builder/handoff";

export function IdeaHandoffBanner() {
  const [handoff, setHandoff] = React.useState<IdeaHandoffPayload | null>(null);

  React.useEffect(() => {
    setHandoff(readIdeaHandoff());
  }, []);

  if (!handoff) return null;

  return (
    <div className="rounded-xl border border-[#62E6AE]/35 bg-[#0B1511] p-4 space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#62E6AE]">
        Selected Idea Loaded From AI Idea Generator
      </p>
      <h3 className="text-base font-bold text-[#F4F5F2]">{handoff.idea.title}</h3>
      <p className="text-xs text-[#9BEBC7]">{handoff.idea.tagline}</p>
      <p className="text-xs text-[#A5B0AA]">
        <strong className="text-[#F4F5F2]">Problem:</strong> {handoff.idea.problemStatement}
      </p>
      <p className="text-xs text-[#A5B0AA]">
        <strong className="text-[#F4F5F2]">MVP:</strong> {handoff.idea.mvp}
      </p>
      {handoff.idea.techStack.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {handoff.idea.techStack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-[#9BEBC7]/15 bg-[#050B09] px-2 py-0.5 text-[11px] text-[#F4F5F2]"
            >
              {tech}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
