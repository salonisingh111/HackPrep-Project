"use client";

import Link from "next/link";
import { ChevronRight, Loader2, RefreshCw } from "lucide-react";
import type { WorkspaceSetupHealth } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";

interface WorkspaceBeforeStartCardProps {
  hasTeam: boolean;
  hasApprovedBlueprint: boolean;
  hasKnownDeadline: boolean;
  isAdmin: boolean;
  setupHealth: WorkspaceSetupHealth;
  isCheckingSetup: boolean;
  onCheckAgain: () => void;
  onFocusDeadline: () => void;
}

const INCLUDES = [
  { title: "Board", desc: "Move tasks from To Do to Completed." },
  { title: "Timeline", desc: "See milestones against your deadline." },
  { title: "Docs", desc: "Keep your problem, solution and decisions." },
  { title: "Activity", desc: "Daily check-ins and team updates." },
  { title: "Submission", desc: "A checklist so nothing is forgotten." },
];

export function WorkspaceBeforeStartCard({
  hasTeam, hasApprovedBlueprint, hasKnownDeadline, isAdmin, setupHealth, isCheckingSetup, onCheckAgain, onFocusDeadline,
}: WorkspaceBeforeStartCardProps) {
  return (
    <div className="space-y-6">
      <section style={{ animationDelay: "240ms" }} className="hp-hub-enter space-y-3">
        <h2 className="text-sm font-bold text-text-main">What your workspace includes</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {INCLUDES.map((item) => (
            <div key={item.title} className="hp-hover-card rounded-xl border border-border-main bg-bg-card p-4">
              <h3 className="text-xs font-bold text-text-main">{item.title}</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ animationDelay: "300ms" }} className="hp-hub-enter space-y-3 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
        <h2 className="text-sm font-bold text-text-main">Before you start</h2>
        <ul className="divide-y divide-border-main text-xs">
          <li className="flex min-h-[44px] flex-wrap items-center justify-between gap-2 py-2">
            <span className="font-medium text-text-main">Team created in Team Hub</span>
            <div className="flex items-center gap-3">
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${hasTeam ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500" : "border-warning-border bg-warning-bg text-warning-text"}`}>{hasTeam ? "Done" : "Not yet"}</span>
              <Link href="/team-hub" className="text-[11px] font-medium text-text-secondary underline hover:text-text-main">View team</Link>
            </div>
          </li>
          <li className="flex min-h-[44px] flex-wrap items-center justify-between gap-2 py-2">
            <span className="font-medium text-text-main">Blueprint approved</span>
            <div className="flex items-center gap-3">
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${hasApprovedBlueprint ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500" : "border-warning-border bg-warning-bg text-warning-text"}`}>{hasApprovedBlueprint ? "Done" : "Not yet"}</span>
              <Link href="/project-builder/blueprint" className="text-[11px] font-medium text-text-secondary underline hover:text-text-main">Open blueprint</Link>
            </div>
          </li>
          <li className="flex min-h-[44px] flex-wrap items-center justify-between gap-2 py-2">
            <span className="font-medium text-text-main">Hackathon deadline known</span>
            <div className="flex items-center gap-3">
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${hasKnownDeadline ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500" : "border-warning-border bg-warning-bg text-warning-text"}`}>{hasKnownDeadline ? "Done" : "Not set"}</span>
              <button type="button" onClick={onFocusDeadline} className="text-[11px] font-medium text-text-secondary underline hover:text-text-main">Set it later</button>
            </div>
          </li>
        </ul>
        <p className="text-[11px] text-text-muted">These checks read your real account data. None of them blocks you from starting.</p>
      </section>

      {isAdmin && (
        <details style={{ animationDelay: "360ms" }} className="hp-hub-enter group rounded-xl border border-border-main bg-bg-card px-4 py-3 text-xs text-text-secondary">
          <summary className="flex min-h-[36px] cursor-pointer list-none items-center justify-between gap-2 font-medium text-text-secondary hover:text-text-main">
            <span className="inline-flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 transition-transform group-open:rotate-90" aria-hidden="true" />
              Setup status (visible to admins only)
            </span>
            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${setupHealth.missingTables.length + setupHealth.missingFunctions.length === 0 ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500" : "border-warning-border bg-warning-bg text-warning-text"}`}>
              {setupHealth.missingTables.length + setupHealth.missingFunctions.length === 0 ? "Healthy" : `${setupHealth.missingTables.length} tables · ${setupHealth.missingFunctions.length} functions missing`}
            </span>
          </summary>

          <div className="mt-3 space-y-3 border-t border-border-main pt-3 text-[11px]">
            {(setupHealth.missingTables.length > 0 || setupHealth.missingFunctions.length > 0) && (
              <p className="rounded-lg border border-warning-border bg-warning-bg px-3 py-2 text-warning-text">
                Run <code className="font-mono font-semibold">supabase/PROJECT_WORKSPACE_COMBINED_SETUP.sql</code> (migrations <code className="font-mono">0014</code>–<code className="font-mono">0020</code>) in Supabase SQL Editor to install tables, RLS policies, and functions.
              </p>
            )}
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1">
                <p className="font-semibold text-text-main">Tables &amp; RLS ({setupHealth.tables.filter((t) => t.exists).length}/{setupHealth.tables.length})</p>
                <div className="flex flex-wrap gap-1.5">
                  {setupHealth.tables.map((t) => (
                    <span key={t.name} className={`rounded border px-2 py-0.5 font-mono text-[10px] ${t.exists ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-500" : "border-danger-border bg-danger-bg text-danger-text"}`}>
                      {t.name}{t.exists && t.rlsEnabled ? " (RLS)" : ""}
                    </span>
                  ))}
                </div>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-text-main">Functions ({setupHealth.functions.filter((f) => f.exists).length}/{setupHealth.functions.length})</p>
                <div className="flex flex-wrap gap-1.5">
                  {setupHealth.functions.map((f) => (
                    <span key={f.name} className={`rounded border px-2 py-0.5 font-mono text-[10px] ${f.exists ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-500" : "border-danger-border bg-danger-bg text-danger-text"}`}>
                      {f.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <Button type="button" size="sm" variant="secondary" disabled={isCheckingSetup} onClick={onCheckAgain} className="active:scale-[0.97]">
              {isCheckingSetup ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
              Check again
            </Button>
          </div>
        </details>
      )}
    </div>
  );
}
