"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface WorkspaceBeforeStartCardProps {
  hasTeam: boolean;
  hasApprovedBlueprint: boolean;
  hasKnownDeadline: boolean;
  isAdmin: boolean;
  missingTables: string[];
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
  hasTeam, hasApprovedBlueprint, hasKnownDeadline, isAdmin, missingTables, onFocusDeadline,
}: WorkspaceBeforeStartCardProps) {
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-text-main">What your workspace includes</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {INCLUDES.map((item) => (
            <div key={item.title} className="rounded-xl border border-border-main bg-bg-card p-4">
              <h3 className="text-xs font-bold text-text-main">{item.title}</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
        <h2 className="text-sm font-bold text-text-main">Before you start</h2>
        <ul className="divide-y divide-border-main text-xs">
          <li className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <span className="font-medium text-text-main">Team created in Team Hub</span>
            <div className="flex items-center gap-3">
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${hasTeam ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500" : "border-warning-border bg-warning-bg text-warning-text"}`}>
                {hasTeam ? "Done" : "Not yet"}
              </span>
              <Link href="/team-hub" className="text-[11px] font-medium text-text-secondary underline hover:text-text-main">View team</Link>
            </div>
          </li>

          <li className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <span className="font-medium text-text-main">Blueprint approved</span>
            <div className="flex items-center gap-3">
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${hasApprovedBlueprint ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500" : "border-warning-border bg-warning-bg text-warning-text"}`}>
                {hasApprovedBlueprint ? "Done" : "Not yet"}
              </span>
              <Link href="/project-builder/blueprint" className="text-[11px] font-medium text-text-secondary underline hover:text-text-main">Open blueprint</Link>
            </div>
          </li>

          <li className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <span className="font-medium text-text-main">Hackathon deadline known</span>
            <div className="flex items-center gap-3">
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${hasKnownDeadline ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500" : "border-warning-border bg-warning-bg text-warning-text"}`}>
                {hasKnownDeadline ? "Done" : "Not set"}
              </span>
              <button type="button" onClick={onFocusDeadline} className="text-[11px] font-medium text-text-secondary underline hover:text-text-main">Set it later</button>
            </div>
          </li>
        </ul>
        <p className="text-[11px] text-text-muted">These checks read your real account data. None of them blocks you from starting.</p>
      </section>

      {isAdmin && (
        <details className="group rounded-xl border border-border-main bg-bg-card px-4 py-3 text-xs text-text-secondary">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 font-medium text-text-secondary hover:text-text-main">
            <ChevronRight className="h-3.5 w-3.5 transition-transform group-open:rotate-90" aria-hidden="true" />
            Setup status (visible to admins only)
          </summary>
          <div className="mt-2.5 border-t border-border-main pt-2.5 text-[11px]">
            {missingTables.length > 0 ? (
              <p className="text-warning-text">
                Missing tables: <code className="font-mono">{missingTables.join(", ")}</code>. Run{" "}
                <code className="font-mono">supabase/FULL_SETUP_SQL_EDITOR.sql</code> in Supabase SQL Editor.
              </p>
            ) : (
              <p className="text-emerald-500">All Project Workspace database tables are initialized.</p>
            )}
          </div>
        </details>
      )}
    </div>
  );
}
