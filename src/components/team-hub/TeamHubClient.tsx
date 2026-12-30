"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, MapPin, Search, Send, Users } from "lucide-react";
import type { TeamHubData } from "@/lib/teams/server";
import { Button } from "@/components/ui/button";
import { ContextualHelpLink } from "@/components/ui/ContextualHelpLink";
import { Input } from "@/components/ui/input";
import { TeamCreateForm } from "./TeamCreateForm";
import { TeamSidebarRequests } from "./TeamSidebarRequests";

interface TeamHubClientProps {
  initialData: TeamHubData;
  initialQuery: string;
  initialRole: string;
}

const TEAM_ROLES = ["Frontend Developer", "Backend Developer", "Full Stack Developer", "UI/UX Designer", "AI/ML Developer"] as const;

export function TeamHubClient({ initialData, initialQuery, initialRole }: TeamHubClientProps) {
  const router = useRouter();
  const [selectedTeamId, setSelectedTeamId] = React.useState(initialData.myTeams.find((t) => t.isOwner)?.id ?? "");
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    const owned = initialData.myTeams.filter((t) => t.isOwner);
    if (owned.length > 0 && !owned.some((t) => t.id === selectedTeamId)) setSelectedTeamId(owned[0].id);
  }, [initialData.myTeams, selectedTeamId]);

  const callJson = async (url: string, method: string, body: Record<string, unknown>, okText: string) => {
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = (await res.json()) as { data: unknown; error: string | null };
      if (!res.ok || json.error) return setErrorMsg(json.error ?? "Action failed.");
      setStatusMsg(okText);
      router.refresh();
    } catch { setErrorMsg("Network error while contacting Team Hub API."); }
  };

  return (
    <div className="mx-auto max-w-[1320px] space-y-6">
      <header className="hp-fade-up flex flex-col justify-between gap-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-main">Team <span className="hp-gradient-text">Hub</span></h1>
          <p className="mt-1 text-sm text-text-secondary">Create your team, find hackathon teammates by skills, and send invites.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="secondary" className="active:scale-[0.98]"><Link href="/settings">Visibility Settings</Link></Button>
          <Button asChild variant="secondary" className="active:scale-[0.98]"><Link href="/profile">Your Skills &amp; Bio</Link></Button>
          <ContextualHelpLink articleId="team-find-teammates" label="Guide" />
        </div>
      </header>

      <TeamCreateForm onCreated={() => { setStatusMsg("Team created."); router.refresh(); }} onError={setErrorMsg} />
      {errorMsg && <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-4 py-2.5 text-xs text-danger-text">{errorMsg}</p>}
      {statusMsg && <p role="status" className="text-xs font-medium text-accent-primary">{statusMsg}</p>}

      <form method="GET" className="grid gap-4 md:grid-cols-[1fr_240px_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <Input name="q" defaultValue={initialQuery} aria-label="Search teammates" placeholder="Search builders by role, skill, or domain..." className="pl-9" />
        </div>
        <select name="role" defaultValue={initialRole} aria-label="Filter by role" className="h-11 rounded-lg border border-border-main bg-input-bg px-3 text-sm text-text-main">
          <option value="">All Team Roles</option>
          {TEAM_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <Button type="submit" variant="secondary">Search</Button>
      </form>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {initialData.myTeams.some((t) => t.isOwner) && (
            <div className="flex items-center gap-3 rounded-xl border border-border-main bg-bg-secondary px-4 py-3 text-xs">
              <span className="font-semibold text-text-main">Invite using team:</span>
              <select value={selectedTeamId} onChange={(e) => setSelectedTeamId(e.target.value)} className="h-9 rounded-lg border border-border-main bg-input-bg px-2.5 text-xs text-text-main">
                {initialData.myTeams.filter((t) => t.isOwner).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          )}

          {initialData.discoverableBuilders.length > 0 ? (
            initialData.discoverableBuilders.map((b, idx) => (
              <article key={b.userId} style={{ animationDelay: `${Math.min(idx, 6) * 55}ms` }} className="hp-fade-up hp-card-interactive rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-text-main">{b.fullName || b.username || "HackPrep Builder"}</h2>
                    {b.headline && <p className="text-sm text-text-secondary">{b.headline}</p>}
                    {b.location && <p className="mt-1 inline-flex items-center gap-1 text-xs text-text-muted"><MapPin className="h-3.5 w-3.5" />{b.location}</p>}
                  </div>
                  {selectedTeamId && (
                    <Button type="button" size="sm" variant="secondary" onClick={() => void callJson("/api/teams/invitations", "POST", { teamId: selectedTeamId, recipientId: b.userId }, `Invitation sent to ${b.fullName || "builder"}.`)}>
                      <Send className="h-3.5 w-3.5" /> Invite
                    </Button>
                  )}
                </div>
                {b.skills && b.skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {b.skills.slice(0, 6).map((s) => <span key={s.name} className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-xs text-text-secondary">{s.name}</span>)}
                  </div>
                )}
                {b.achievements && b.achievements.length > 0 && (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-accent-secondary"><Award className="h-3.5 w-3.5" />{b.achievements[0].position} — {b.achievements[0].hackathonName}</p>
                )}
              </article>
            ))
          ) : (
            <div className="hp-fade-up rounded-2xl border border-dashed border-border-main bg-bg-card p-8 text-center">
              <Users className="mx-auto mb-3 h-8 w-8 text-accent-primary" aria-hidden="true" />
              <h2 className="text-base font-semibold text-text-main">No teammates found yet</h2>
              <p className="mx-auto mt-1 max-w-md text-xs text-text-secondary">Teammates appear here once they turn on Profile Visibility &amp; Discovery in Settings.</p>
            </div>
          )}

          {initialData.browseTeams.filter((t) => !t.isMember).map((team, idx) => (
            <article key={team.id} style={{ animationDelay: `${Math.min(idx, 6) * 55}ms` }} className="hp-fade-up hp-card-interactive flex items-center justify-between gap-4 rounded-2xl border border-border-main bg-bg-secondary p-5">
              <div>
                <h3 className="text-sm font-semibold text-text-main">{team.name}</h3>
                <p className="text-xs text-text-secondary">{team.description || "Open hackathon team"}</p>
              </div>
              <Button type="button" size="sm" variant="secondary" disabled={team.hasRequested} onClick={() => void callJson("/api/teams/join-requests", "POST", { teamId: team.id }, `Join request sent to ${team.name}.`)}>
                {team.hasRequested ? "Requested" : "Request to Join"}
              </Button>
            </article>
          ))}
        </div>

        <TeamSidebarRequests
          myTeams={initialData.myTeams}
          incomingInvitations={initialData.incomingInvitations}
          incomingJoinRequests={initialData.incomingJoinRequests}
          onRespondInvite={(id, status) => void callJson("/api/teams/invitations", "PATCH", { id, status }, `Invitation ${status}.`)}
          onRespondJoinRequest={(id, status) => void callJson("/api/teams/join-requests", "PATCH", { id, status }, `Join request ${status}.`)}
        />
      </section>
    </div>
  );
}
