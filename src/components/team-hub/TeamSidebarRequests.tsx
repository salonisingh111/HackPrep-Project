"use client";

import * as React from "react";
import { Check, UserPlus, Users, X } from "lucide-react";
import type { TeamInvitationItem, TeamJoinRequestItem, TeamSummary } from "@/lib/teams/server";

interface TeamSidebarRequestsProps {
  myTeams: TeamSummary[];
  incomingInvitations: TeamInvitationItem[];
  incomingJoinRequests: TeamJoinRequestItem[];
  onRespondInvite: (id: string, status: "accepted" | "declined") => void;
  onRespondJoinRequest: (id: string, status: "accepted" | "declined") => void;
}

export function TeamSidebarRequests({
  myTeams,
  incomingInvitations,
  incomingJoinRequests,
  onRespondInvite,
  onRespondJoinRequest,
}: TeamSidebarRequestsProps) {
  return (
    <aside className="space-y-4">
      <div className="rounded-2xl border border-border-main bg-bg-secondary p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-text-main">
          <Users className="h-4 w-4 text-accent-primary" aria-hidden="true" />
          My Teams ({myTeams.length})
        </div>
        {myTeams.length > 0 ? (
          <ul className="space-y-2.5">
            {myTeams.map((t) => (
              <li key={t.id} className="rounded-xl border border-border-main bg-bg-card p-3">
                <p className="text-sm font-semibold text-text-main">{t.name}</p>
                <p className="text-xs text-text-secondary">
                  {t.members.length} member{t.members.length === 1 ? "" : "s"} · {t.isOwner ? "Owner" : "Member"}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-text-muted">Create or join a team to get started.</p>
        )}
      </div>

      <div className="rounded-2xl border border-border-main bg-bg-secondary p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-text-main">
          <UserPlus className="h-4 w-4 text-accent-primary" aria-hidden="true" />
          Invitations ({incomingInvitations.length})
        </div>
        {incomingInvitations.length > 0 ? (
          <ul className="space-y-2.5">
            {incomingInvitations.map((inv) => (
              <li key={inv.id} className="space-y-2 rounded-xl border border-border-main bg-bg-card p-3">
                <p className="text-xs font-semibold text-text-main">{inv.teamName}</p>
                <p className="text-xs text-text-secondary">Invited by {inv.senderName}</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => onRespondInvite(inv.id, "accepted")} className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-lg bg-accent-primary px-2.5 text-xs font-semibold text-accent-primary-fg">
                    <Check className="h-3.5 w-3.5" /> Accept
                  </button>
                  <button type="button" onClick={() => onRespondInvite(inv.id, "declined")} className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-lg border border-border-main px-2.5 text-xs text-text-secondary hover:text-text-main">
                    <X className="h-3.5 w-3.5" /> Decline
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-text-muted">No pending invitations.</p>
        )}
      </div>

      {incomingJoinRequests.length > 0 && (
        <div className="rounded-2xl border border-border-main bg-bg-secondary p-5">
          <h3 className="mb-3 text-sm font-semibold text-text-main">
            Join Requests ({incomingJoinRequests.length})
          </h3>
          <ul className="space-y-2.5">
            {incomingJoinRequests.map((jr) => (
              <li key={jr.id} className="space-y-2 rounded-xl border border-border-main bg-bg-card p-3">
                <p className="text-xs font-semibold text-text-main">{jr.requesterName} → {jr.teamName}</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => onRespondJoinRequest(jr.id, "accepted")} className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-lg bg-accent-primary px-2.5 text-xs font-semibold text-accent-primary-fg">Accept</button>
                  <button type="button" onClick={() => onRespondJoinRequest(jr.id, "declined")} className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-lg border border-border-main px-2.5 text-xs text-text-secondary">Decline</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
