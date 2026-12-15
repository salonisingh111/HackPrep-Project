"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, Compass, RefreshCw, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

const PROGRESS_MESSAGES = [
  "Understanding your project requirements...",
  "Evaluating team capabilities...",
  "Preparing feasible project concepts...",
  "Structuring project recommendations...",
];

export function ResultsLoadingState() {
  const [msgIdx, setMsgIdx] = React.useState(0);

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setMsgIdx((cur) => (cur + 1) % PROGRESS_MESSAGES.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="space-y-5" role="status" aria-live="polite">
      <div className="flex items-center gap-3 rounded-xl border border-accent-primary/35 bg-accent-soft px-4 py-3 text-sm font-medium text-text-main">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-accent-primary" aria-hidden="true" />
        <span>{PROGRESS_MESSAGES[msgIdx]}</span>
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="space-y-4 rounded-2xl border border-border-main bg-bg-card p-6">
            <div className="h-5 w-2/3 animate-pulse rounded bg-bg-secondary" />
            <div className="h-4 w-full animate-pulse rounded bg-bg-secondary" />
            <div className="h-20 w-full animate-pulse rounded bg-bg-secondary" />
            <div className="flex gap-2">
              <div className="h-6 w-16 animate-pulse rounded bg-bg-secondary" />
              <div className="h-6 w-20 animate-pulse rounded bg-bg-secondary" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResultsErrorState({
  error,
  onRetry,
  onEdit,
}: {
  error: string;
  onRetry: () => void;
  onEdit: () => void;
}) {
  return (
    <div role="alert" className="mx-auto max-w-lg rounded-2xl border border-danger-border bg-danger-bg p-6 text-center">
      <AlertCircle className="mx-auto mb-3 h-7 w-7 text-danger-text" aria-hidden="true" />
      <h2 className="text-base font-semibold text-danger-text">Unable to generate project ideas</h2>
      <p className="mt-1 text-xs leading-relaxed text-danger-text/90">{error}</p>
      <div className="mt-5 flex justify-center gap-3">
        <Button type="button" size="sm" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Retry
        </Button>
        <Button type="button" size="sm" variant="secondary" onClick={onEdit}>
          Edit requirements
        </Button>
      </div>
    </div>
  );
}

export function ResultsEmptyState() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-border-main bg-bg-card p-10 text-center">
      <Compass className="mx-auto mb-3 h-7 w-7 text-accent-primary" aria-hidden="true" />
      <h2 className="text-base font-semibold text-text-main">No generated ideas loaded</h2>
      <p className="mt-1 text-xs text-text-secondary">
        Complete the 3-step Idea Discovery wizard to generate project concepts tailored to your brief.
      </p>
      <Button asChild size="sm" className="mt-4">
        <Link href="/project-builder/idea-generator">Go to Idea Discovery</Link>
      </Button>
    </div>
  );
}

export function ResultsNoMatchState({ onClearFilters }: { onClearFilters: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-border-main bg-bg-card p-10 text-center">
      <SearchX className="mx-auto mb-3 h-7 w-7 text-text-muted" aria-hidden="true" />
      <h2 className="text-base font-semibold text-text-main">No matching project ideas</h2>
      <p className="mt-1 text-xs text-text-secondary">Try clearing your search query or filters.</p>
      <Button type="button" size="sm" variant="secondary" className="mt-4" onClick={onClearFilters}>
        Clear filters
      </Button>
    </div>
  );
}
