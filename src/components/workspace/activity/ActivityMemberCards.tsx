"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Clock3, ExternalLink, Pencil, Users } from "lucide-react";
import type {
  WorkspaceActivityEvent, WorkspaceCheckin, WorkspaceDocument,
  WorkspaceMember, WorkspaceMemberAvailability, WorkspaceTask, WorkspaceTaskComment,
} from "@/lib/workspace/types";
import {
  getMemberLastActivityMs, getMemberStats, getTodayCheckinStatus,
  isMemberInactiveThreeDays, memberInitials, type TodayCheckinStatus,
} from "./activity-utils";

interface ActivityMemberCardsProps {
  projectId: string;
  projectCreatedAt: string;
  todayDate: string;
  currentUserId: string;
  isOwner: boolean;
  canEdit: boolean;
  members: WorkspaceMember[];
  tasks: WorkspaceTask[];
  availability: WorkspaceMemberAvailability[];
  checkins: WorkspaceCheckin[];
  activities: WorkspaceActivityEvent[];
  documents: WorkspaceDocument[];
  comments: WorkspaceTaskComment[];
  onlineUserIds: Set<string>;
  onSaveFocus: (targetUserId: string, projectFocus: string) => Promise<boolean>;
}

function StatusChip({ status }: { status: TodayCheckinStatus }) {
  const cls =
    status === "Done" ? "border-accent-primary/40 bg-accent-soft text-accent-primary"
      : status === "Blocker" ? "border-warning-border bg-warning-bg text-warning-text"
        : "border-border-main bg-bg-secondary text-text-secondary";
  const Icon = status === "Done" ? CheckCircle2 : status === "Blocker" ? AlertTriangle : Clock3;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${cls}`}>
      <Icon className="h-3 w-3" aria-hidden="true" /> {status}
    </span>
  );
}

export function ActivityMemberCards(props: ActivityMemberCardsProps) {
  const [editingUid, setEditingUid] = React.useState<string | null>(null);
  const [focusDraft, setFocusDraft] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);

  const memberMeta = props.members.map((m) => {
    const latestMs = getMemberLastActivityMs(m.userId, props.activities, props.checkins, props.tasks, props.documents, props.comments);
    const isOnline = props.onlineUserIds.has(m.userId) || (latestMs !== null && Date.now() - latestMs <= 5 * 60_000);
    const isInactive = isMemberInactiveThreeDays(latestMs, props.projectCreatedAt);
    return { member: m, stats: getMemberStats(m.userId, props.tasks, props.availability), status: getTodayCheckinStatus(m.userId, props.checkins, props.todayDate), isOnline, isInactive };
  });
  const quietMembers = memberMeta.filter((x) => x.isInactive);

  const commitFocus = async (uid: string) => {
    setIsSaving(true);
    await props.onSaveFocus(uid, focusDraft.trim());
    setIsSaving(false);
    setEditingUid(null);
  };

  return (
    <section className="space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-text-main"><Users className="h-4 w-4 text-accent-primary" aria-hidden="true" /> Team Activity &amp; Focus</h2>
          <p className="text-xs text-text-secondary">Membership and invites come from Team Hub. Track daily focus and open workload here.</p>
        </div>
        <Link href="/team-hub" className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border-main bg-bg-secondary px-3.5 text-xs font-semibold text-text-main hover:border-accent-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring">
          Manage team in Team Hub <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {quietMembers.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border-main bg-bg-secondary/60 px-3.5 py-2.5 text-xs text-text-secondary">
          <span className="font-semibold text-text-main">No updates for 3 days:</span>
          {quietMembers.map(({ member }) => (
            <span key={member.userId} className="rounded-full border border-border-main bg-bg-card px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">{member.fullName}</span>
          ))}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {memberMeta.map(({ member: m, stats, status, isOnline, isInactive }, idx) => {
          const canEditFocus = props.canEdit && (m.userId === props.currentUserId || props.isOwner);
          const profileHref = `/team-hub?q=${encodeURIComponent(m.username || m.fullName)}`;
          return (
            <article key={m.userId} style={{ animationDelay: `${Math.min(idx, 6) * 40}ms` }} className="hp-fade-up flex flex-col justify-between gap-3 rounded-xl border border-border-main bg-bg-secondary/50 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <Link href={profileHref} aria-label={`Open ${m.fullName} Team Hub profile`} className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-main bg-accent-soft text-xs font-bold text-accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring">
                    {m.avatarUrl ? <img src={m.avatarUrl} alt={m.fullName} className="h-full w-full rounded-full object-cover" /> : memberInitials(m.fullName)}
                    {isOnline && <span aria-label="Active in last 5 minutes" title="Active in last 5 minutes" className="hp-presence-pulse absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-bg-card bg-accent-primary" />}
                  </Link>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-text-main">{m.fullName}</p>
                    <p className="text-[11px] capitalize text-text-muted">{m.role}{isOnline ? " · Active now" : ""}</p>
                  </div>
                </div>
                <StatusChip status={status} />
              </div>

              <div className="space-y-1 text-xs">
                {editingUid === m.userId ? (
                  <form onSubmit={(e) => { e.preventDefault(); void commitFocus(m.userId); }} className="flex gap-1.5">
                    <input value={focusDraft} onChange={(e) => setFocusDraft(e.target.value)} maxLength={120} placeholder="e.g. Backend and database" aria-label="Project focus" className="min-h-[36px] flex-1 rounded-lg border border-border-main bg-input-bg px-2.5 text-xs text-text-main" />
                    <button type="submit" disabled={isSaving} className="min-h-[36px] rounded-lg bg-accent-primary px-2.5 text-xs font-semibold text-accent-primary-fg">{isSaving ? "..." : "Save"}</button>
                  </form>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-text-secondary">{stats.projectFocus || "No project focus set"}</p>
                    {canEditFocus && (
                      <button type="button" onClick={() => { setEditingUid(m.userId); setFocusDraft(stats.projectFocus); }} aria-label={`Edit focus for ${m.fullName}`} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-muted hover:bg-bg-card hover:text-text-main"><Pencil className="h-3.5 w-3.5" /></button>
                    )}
                  </div>
                )}
                {isInactive && <p className="text-[11px] text-text-muted">No updates for 3 days</p>}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border-main pt-2.5 text-xs">
                <span className="font-medium text-text-secondary">{stats.openTaskCount} open · {stats.estimatedHours}h est.</span>
                <Link href={`/workspace/${encodeURIComponent(props.projectId)}/board?assignee=${encodeURIComponent(m.userId)}`} className="inline-flex min-h-[36px] items-center rounded-lg px-2.5 font-semibold text-accent-primary hover:bg-accent-soft/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring">
                  View tasks
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
