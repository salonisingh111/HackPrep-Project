"use client";

import type { DiscoveryIdea } from "@/lib/idea-discovery/types";

export function IdeaDetailSections({ idea }: { idea: DiscoveryIdea }) {
  return (
    <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-sm">
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Overview</h3>
        <p className="mt-1 leading-relaxed text-text-main">{idea.concept}</p>
      </section>
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Problem Statement</h3>
        <p className="mt-1 leading-relaxed text-text-secondary">{idea.problem}</p>
      </section>
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Proposed Solution</h3>
        <p className="mt-1 leading-relaxed text-text-secondary">{idea.solution}</p>
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border-main bg-bg-secondary p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Estimated Scope</h3>
          <p className="mt-1 text-xs leading-relaxed text-text-main">{idea.scope}</p>
        </div>
        <div className="rounded-xl border border-border-main bg-bg-secondary p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Unique Value</h3>
          <p className="mt-1 text-xs leading-relaxed text-text-main">{idea.uniqueValue}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border-main bg-bg-secondary p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Core Features</h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-text-secondary">
            {idea.keyFeatures.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </div>
        <div className="rounded-xl border border-border-main bg-bg-secondary p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Optional Features</h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-text-secondary">
            {(idea.optionalFeatures.length > 0 ? idea.optionalFeatures : ["Future polish items after MVP"]).map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Suggested Tech Stack</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {idea.techStack.map((t) => (
              <span key={t} className="rounded-md border border-border-main bg-bg-secondary px-2.5 py-1 text-xs text-text-main">{t}</span>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Required Skills</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {idea.requiredSkills.map((s) => (
              <span key={s} className="rounded-md border border-border-main bg-bg-secondary px-2.5 py-1 text-xs text-text-main">{s}</span>
            ))}
          </div>
        </div>
      </div>

      <section>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Target Users</h3>
        <p className="mt-1 text-xs text-text-secondary">{idea.targetUsers.join(", ")}</p>
      </section>
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">MVP Recommendation &amp; Feasibility</h3>
        <p className="mt-1 text-xs leading-relaxed text-text-main"><strong>MVP:</strong> {idea.mvpRecommendation}</p>
        <p className="mt-1 text-xs leading-relaxed text-text-secondary"><strong>Feasibility:</strong> {idea.feasibilitySummary}</p>
      </section>
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Technical Challenges</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-text-secondary">
          {idea.technicalChallenges.map((c) => <li key={c}>{c}</li>)}
        </ul>
      </section>
      <div className="rounded-xl border border-accent-primary/30 bg-accent-soft p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-accent-primary">Why this fits your requirements</h3>
        <p className="mt-1 text-xs leading-relaxed text-text-main">{idea.relevanceReason}</p>
      </div>
    </div>
  );
}
