"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Clock, History, Trash2 } from "lucide-react";
import {
  resolveEffectiveDomain,
  resolveEffectiveTime,
  type DiscoveryHistoryItem,
} from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";

interface RecentGenerationsPanelProps {
  items: DiscoveryHistoryItem[];
  onDeleteHistory: (requestId: string) => Promise<{ ok: boolean; error?: string }>;
  onStartDiscovery: () => void;
}

export function RecentGenerationsPanel({
  items,
  onDeleteHistory,
  onStartDiscovery,
}: RecentGenerationsPanelProps) {
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [confirmId, setConfirmId] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleConfirmDelete = async (requestId: string) => {
    setErrorMsg(null);
    setDeletingId(requestId);
    const res = await onDeleteHistory(requestId);
    setDeletingId(null);
    if (res.ok) {
      setConfirmId(null);
    } else {
      setErrorMsg(res.error ?? "Unable to delete history entry.");
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[720px] rounded-2xl border border-dashed border-border-main bg-bg-card p-10 text-center">
        <History className="mx-auto mb-3 h-7 w-7 text-accent-primary" aria-hidden="true" />
        <h2 className="text-base font-semibold text-text-main">No recent generations yet</h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-text-secondary">
          Your completed Idea Discovery runs appear here so you can revisit any session without calling Gemini again.
        </p>
        <Button type="button" size="sm" className="mt-4" onClick={onStartDiscovery}>
          Start Idea Discovery
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-text-main">Recent Generations</h2>
        <p className="text-xs text-text-secondary">
          Reopen saved sessions directly from Supabase without consuming Gemini quota.
        </p>
      </div>

      {errorMsg && <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-4 py-2.5 text-xs text-danger-text">{errorMsg}</p>}

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => {
          const domainLabel = resolveEffectiveDomain(item.brief) || item.brief.domain || "General";
          const timeLabel = resolveEffectiveTime(item.brief) || item.brief.availableTime;
          const isConfirming = confirmId === item.requestId;
          return (
            <article key={item.requestId} className="flex flex-col justify-between rounded-2xl border border-border-main bg-bg-card p-5 shadow-[var(--shadow-card)]">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-primary">
                    {domainLabel} · {item.brief.projectPurpose}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-text-muted">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-text-secondary">{item.brief.difficulty} · {timeLabel} · {item.brief.teamSize} · {item.ideaCount} ideas</p>
                {item.brief.problemStatement && <p className="line-clamp-2 text-xs text-text-main">{item.brief.problemStatement}</p>}
                {item.ideaTitles.length > 0 && (
                  <ul className="space-y-1 border-t border-border-main pt-2.5 text-xs text-text-secondary">
                    {item.ideaTitles.slice(0, 3).map((title) => (
                      <li key={title} className="truncate font-medium text-text-main">• {title}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-main pt-3">
                {isConfirming ? (
                  <div className="flex items-center gap-1.5 text-xs">
                    <button type="button" disabled={deletingId === item.requestId} onClick={() => void handleConfirmDelete(item.requestId)} className="rounded-lg bg-danger-text px-2.5 py-1.5 font-semibold text-white">
                      {deletingId === item.requestId ? "Deleting..." : "Confirm"}
                    </button>
                    <button type="button" onClick={() => setConfirmId(null)} className="rounded-lg border border-border-main px-2.5 py-1.5 text-text-secondary">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmId(item.requestId)} className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-text-secondary hover:bg-danger-bg hover:text-danger-text">
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                  </button>
                )}
                <Button asChild size="sm" variant="secondary">
                  <Link href={`/project-builder/idea-generator/results?requestId=${encodeURIComponent(item.requestId)}`}>
                    Reopen Results <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
