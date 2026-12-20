"use client";

import Link from "next/link";
import { Activity, CheckCircle2, ClipboardList, MessageSquarePlus } from "lucide-react";
import type {
  WorkspaceActivityEvent,
  WorkspaceCheckin,
  WorkspaceMember,
  WorkspaceSubmissionItem,
} from "@/lib/workspace/types";
import { getTodayCheckinsByMember } from "./overview-utils";

interface OverviewFeedCardsProps {
  projectId: string;
  submissionItems: WorkspaceSubmissionItem[];
  checkins: WorkspaceCheckin[];
  activities: WorkspaceActivityEvent[];
  members: WorkspaceMember[];
}

export function OverviewFeedCards({
  projectId, submissionItems, checkins, activities, members,
}: OverviewFeedCardsProps) {
  const requiredItems = submissionItems.filter((s) => s.required);
  const readyRequired = requiredItems.filter((s) => s.status === "ready").length;
  const openItems = submissionItems.filter((s) => s.status !== "ready").slice(0, 4);
  const todayCheckins = getTodayCheckinsByMember(members, checkins);
  const recentFive = activities.slice(0, 5);
  const memberName = (uid: string) => members.find((m) => m.userId === uid)?.fullName ?? "Teammate";

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="hp-overview-card hp-fade-up hp-stagger-3 space-y-3 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-base font-bold text-text-main">
            <ClipboardList className="h-4 w-4 text-accent-primary" aria-hidden="true" /> Submission Readiness
          </h2>
          <Link href={`/workspace/${encodeURIComponent(projectId)}/submission`} className="text-xs font-semibold text-accent-primary hover:underline">
            Submission
          </Link>
        </div>
        <p className="text-sm font-bold text-text-main">{readyRequired} of {requiredItems.length} required ready</p>
        {openItems.length === 0 ? (
          <p className="text-xs text-accent-primary">All checklist items are marked ready.</p>
        ) : (
          <ul className="space-y-1.5 text-xs text-text-secondary">
            {openItems.map((it) => (
              <li key={it.id} className="flex items-center justify-between gap-2 rounded-lg border border-border-main bg-bg-secondary/60 px-3 py-2">
                <span className="truncate text-text-main">{it.title}</span>
                <span className="shrink-0 text-[10px] uppercase text-text-muted">{it.required ? "Required" : "Optional"}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="hp-overview-card hp-fade-up hp-stagger-4 space-y-3 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-base font-bold text-text-main">
            <CheckCircle2 className="h-4 w-4 text-accent-primary" aria-hidden="true" /> Today&apos;s Check-ins
          </h2>
          <Link href={`/workspace/${encodeURIComponent(projectId)}/activity`} className="inline-flex items-center gap-1 text-xs font-semibold text-accent-primary hover:underline">
            <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" /> Add my check-in
          </Link>
        </div>
        <ul className="space-y-2 text-xs">
          {todayCheckins.map(({ member, latest }) => (
            <li key={member.userId} className="rounded-xl border border-border-main bg-bg-secondary/60 px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-text-main">{member.fullName}</strong>
                <span className={latest ? "font-semibold text-accent-primary" : "text-text-muted"}>
                  {latest ? "Checked in" : "Pending"}
                </span>
              </div>
              {latest && <p className="mt-0.5 line-clamp-1 text-[11px] text-text-secondary">Did: {latest.did}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section className="hp-overview-card hp-fade-up hp-stagger-5 space-y-3 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-base font-bold text-text-main">
            <Activity className="h-4 w-4 text-accent-primary" aria-hidden="true" /> Recent Updates
          </h2>
          <Link href={`/workspace/${encodeURIComponent(projectId)}/activity`} className="text-xs font-semibold text-accent-primary hover:underline">
            Activity
          </Link>
        </div>
        {recentFive.length === 0 ? (
          <p className="text-xs text-text-secondary">No activity recorded yet.</p>
        ) : (
          <ul className="space-y-2 text-xs">
            {recentFive.map((ev) => (
              <li key={ev.id} className="flex items-start justify-between gap-2 rounded-xl border border-border-main bg-bg-secondary/60 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate font-medium text-text-main">{ev.summary}</p>
                  <p className="text-[11px] text-text-muted">{memberName(ev.actorId)}</p>
                </div>
                <span className="shrink-0 text-[11px] text-text-muted">
                  {new Date(ev.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
