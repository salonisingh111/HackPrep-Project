"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { WorkspaceTeamSummary } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface WorkspaceManualCreateCardProps {
  teams: WorkspaceTeamSummary[];
  isAdmin: boolean;
  isPreparing: boolean;
  nameInputRef: React.RefObject<HTMLInputElement | null>;
  deadlineInputRef: React.RefObject<HTMLInputElement | null>;
  onDeadlineChanged: (val: string) => void;
  onCreateStart: (title: string) => void;
  onCreateFail: (message: string) => void;
  onCreated: (projectId: string) => void;
}

export function WorkspaceManualCreateCard({
  teams, isAdmin, isPreparing, nameInputRef, deadlineInputRef, onDeadlineChanged, onCreateStart, onCreateFail, onCreated,
}: WorkspaceManualCreateCardProps) {
  const [name, setName] = React.useState("");
  const [hackathonName, setHackathonName] = React.useState("");
  const [deadline, setDeadline] = React.useState("");
  const [teamId, setTeamId] = React.useState("");
  const [isBusy, setIsBusy] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPreparing) return;
    if (name.trim().length < 2) {
      setErrorMsg("Project name must be at least 2 characters.");
      return;
    }
    setIsBusy(true);
    setErrorMsg(null);
    onCreateStart("Creating your project workspace...");
    try {
      const res = await fetch("/api/workspace/v2/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          teamId: teamId || null,
          hackathonName: hackathonName.trim() || null,
          submissionDeadline: deadline ? new Date(deadline).toISOString() : null,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        }),
      });
      const json = (await res.json()) as { data?: { projectId?: string }; error: string | null };
      if (!res.ok || json.error || !json.data?.projectId) {
        const isSchemaErr = res.status === 503 || (json.error ?? "").toLowerCase().includes("unavailable");
        const msg = isSchemaErr && !isAdmin
          ? "Project Workspace is being prepared. Please try again shortly."
          : (json.error ?? "Failed to create project.");
        setErrorMsg(msg);
        onCreateFail(msg);
        return;
      }
      onCreated(json.data.projectId);
    } catch {
      const msg = "Network error while creating project. Check your connection and retry.";
      setErrorMsg(msg);
      onCreateFail(msg);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <section style={{ animationDelay: "180ms" }} className="hp-hub-enter hp-hover-card flex flex-col justify-between gap-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-text-main">Create project manually</h2>
          <p className="mt-1 text-xs text-text-secondary">Start with an empty workspace and add tasks yourself.</p>
        </div>

        <form id="manual-create-form" onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="space-y-1">
            <label htmlFor="hub-man-name" className="font-semibold text-text-main">Project name</label>
            <Input ref={nameInputRef} id="hub-man-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Smart Grocery Billing" required />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="hub-man-hack" className="font-semibold text-text-main">Hackathon (optional)</label>
              <Input id="hub-man-hack" value={hackathonName} onChange={(e) => setHackathonName(e.target.value)} placeholder="Hackathon name" />
            </div>
            <div className="space-y-1">
              <label htmlFor="hub-man-due" className="font-semibold text-text-main">Submission deadline (optional)</label>
              <Input ref={deadlineInputRef} id="hub-man-due" type="datetime-local" value={deadline} onChange={(e) => { setDeadline(e.target.value); onDeadlineChanged(e.target.value); }} />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="hub-man-team" className="font-semibold text-text-main">Team</label>
            <select id="hub-man-team" value={teamId} onChange={(e) => setTeamId(e.target.value)} className="min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-text-main">
              <option value="">Working solo</option>
              {teams.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.members.length} members)</option>)}
            </select>
            <p className="pt-0.5 text-[11px] text-text-secondary">
              Teams and invites are managed in Team Hub.{" "}
              <Link href="/team-hub" className="font-semibold text-accent-primary hover:underline">Open Team Hub</Link>
            </p>
          </div>

          {errorMsg && <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger-text">{errorMsg}</p>}

          <Button type="submit" variant="secondary" disabled={isPreparing || isBusy || name.trim().length < 2} className="w-full justify-start active:scale-[0.97]">
            {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            {isBusy ? "Creating project..." : "Create project"}
          </Button>
        </form>
      </div>
    </section>
  );
}
