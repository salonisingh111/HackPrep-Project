"use client";

import * as React from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import type { DiscoveryIdea } from "@/lib/idea-discovery/types";
import { VALIDATOR_HANDOFF_KEY } from "./useIdeaResults";

export function ValidatorSelectedIdeaCard({ initialIdea }: { initialIdea: DiscoveryIdea | null }) {
  const [idea, setIdea] = React.useState<DiscoveryIdea | null>(initialIdea);

  React.useEffect(() => {
    if (initialIdea) return;
    try {
      const raw = window.sessionStorage.getItem(VALIDATOR_HANDOFF_KEY);
      if (raw) setIdea(JSON.parse(raw) as DiscoveryIdea);
    } catch {
      // Ignore storage errors.
    }
  }, [initialIdea]);

  if (!idea) return null;

  return (
    <article className="space-y-4 rounded-2xl border border-accent-primary/40 bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent-primary">
            Selected from Idea Discovery
          </p>
          <h2 className="mt-1 text-xl font-bold text-text-main">{idea.title}</h2>
          <p className="mt-1 text-sm text-text-secondary">{idea.concept}</p>
        </div>
        <span className="rounded-full border border-border-main bg-bg-secondary px-3 py-1 text-xs font-medium text-accent-primary">
          {idea.difficulty} · {idea.scope}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border-main bg-bg-secondary p-4 text-xs">
          <p className="inline-flex items-center gap-1.5 font-semibold text-text-main">
            <CheckCircle2 className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
            Proposed MVP &amp; Target Users
          </p>
          <p className="mt-1.5 text-text-secondary">{idea.solution}</p>
          <p className="mt-2 font-medium text-text-main">Users: {idea.targetUsers.join(", ")}</p>
        </div>

        <div className="rounded-xl border border-border-main bg-bg-secondary p-4 text-xs">
          <p className="inline-flex items-center gap-1.5 font-semibold text-text-main">
            <ShieldAlert className="h-3.5 w-3.5 text-accent-secondary" aria-hidden="true" />
            Technical Challenges to Validate
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
            {idea.technicalChallenges.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
