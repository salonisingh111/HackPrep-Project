"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { areAllCoreSectionsReviewed, computeRoadmapDueDateIso, countUnverifiedApiItems } from "@/lib/blueprint/mappers";
import type { SavedBlueprintRecord } from "@/lib/blueprint/types";
import { emitNotificationsUpdated } from "@/lib/notifications/client";
import { Button } from "@/components/ui/button";
import { BlueprintErrorBoundary } from "./BlueprintErrorBoundary";
import { BlueprintProgressTracker } from "./BlueprintProgressTracker";
import { BlueprintWaveBackdrop } from "./BlueprintWaveBackdrop";
import { HandoffConfirmModal } from "./HandoffConfirmModal";
import { HandoffReviewSidebar } from "./HandoffReviewSidebar";

interface TaskSelectionRow {
  id: string;
  phase: string;
  title: string;
  windowLabel: string;
  endOffset: number;
  assignee: string;
  selected: boolean;
}

export function BlueprintHandoffClient({ record }: { record: SavedBlueprintRecord }) {
  const { projectContext, sections, sectionStatus } = record;
  const members = sections.team.members.map((m) => m.label);
  const unitPrefix = sections.roadmap.unit === "hours" ? "Hour" : "Day";

  const [rows, setRows] = React.useState<TaskSelectionRow[]>(() =>
    sections.roadmap.phases.flatMap((p) => p.tasks.map((t) => ({
      id: t.id, phase: p.name, title: t.title, windowLabel: `${unitPrefix} ${p.start}–${p.end}`, endOffset: p.end,
      assignee: sections.team.members.find((m) => m.task_ids.includes(t.id))?.label ?? members[0] ?? "Member 1", selected: true,
    })))
  );
  const [setDueDates, setSetDueDates] = React.useState(true);
  const [keepLinked, setKeepLinked] = React.useState(true);
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);
  const [isBusy, setIsBusy] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successInfo, setSuccessInfo] = React.useState<{ projectId: string | null; count: number } | null>(null);

  const isAllReviewed = areAllCoreSectionsReviewed(sectionStatus);
  const unverifiedCount = countUnverifiedApiItems(sections);
  const selectedRows = rows.filter((r) => r.selected);

  const submitApprove = async (mode: "approve_and_send" | "save_only") => {
    setIsBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/blueprint/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blueprintId: record.id,
          mode,
          keepLinked,
          tasks: selectedRows.map((r) => ({ title: r.title, phase: r.phase, assignee_label: r.assignee, priority: r.phase.toLowerCase().includes("setup") || r.phase.toLowerCase().includes("backend") ? "high" : "medium", due_date: setDueDates ? computeRoadmapDueDateIso(r.endOffset, sections.roadmap.unit) : null })),
        }),
      });
      const json = (await res.json()) as { data?: { projectId?: string | null; insertedCount?: number }; error: string | null };
      if (!res.ok || json.error) { setErrorMsg(json.error ?? "Failed to hand off tasks."); setIsConfirmOpen(false); return; }
      setIsConfirmOpen(false);
      emitNotificationsUpdated();
      if (mode === "approve_and_send") setSuccessInfo({ projectId: json.data?.projectId ?? null, count: json.data?.insertedCount ?? selectedRows.length });
    } catch {
      setErrorMsg("Network error while handing off tasks. Please retry.");
      setIsConfirmOpen(false);
    } finally { setIsBusy(false); }
  };

  return (
    <BlueprintErrorBoundary fallbackTitle="Unable to load Approve & Handoff">
    <div className="relative min-h-[calc(100vh-8rem)] pb-12">
      <BlueprintWaveBackdrop />
      <div className="relative z-10 mx-auto max-w-[1160px] space-y-6">
        <header className="space-y-1 border-b border-border-main pb-4">
          <h1 className="text-2xl font-bold text-text-main sm:text-3xl">Approve and hand off</h1>
          <p className="text-xs text-text-secondary">Check the blueprint, choose what becomes a task, then start building.</p>
        </header>
        <BlueprintProgressTracker activeStage="handoff" />
        {errorMsg && <div role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-xs text-danger-text">{errorMsg}</div>}

        {successInfo ? (
          <section className="mx-auto max-w-lg space-y-4 rounded-2xl border border-emerald-500/35 bg-bg-card p-8 text-center shadow-[var(--shadow-card)]">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" aria-hidden="true" />
            <h2 className="text-xl font-bold text-text-main">Blueprint Approved &amp; Sent to Workspace</h2>
            <p className="text-xs text-text-secondary">Created {successInfo.count} tasks under {projectContext.projectName} inside Project Workspace.</p>
            <div className="flex justify-center gap-3 pt-2">
              <Button asChild><Link href={successInfo.projectId ? `/project-workspace?projectId=${encodeURIComponent(successInfo.projectId)}` : "/project-workspace"}>Open Project Workspace <ArrowRight className="h-4 w-4" /></Link></Button>
              <Button asChild variant="secondary"><Link href={`/project-builder/blueprint/${record.id}`}>Back to Blueprint</Link></Button>
            </div>
          </section>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
            <HandoffReviewSidebar record={record} unverifiedCount={unverifiedCount} />
            <section className="space-y-5 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-text-main">Tasks to send to Project Workspace</h2>
                <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-primary">{selectedRows.length} tasks · {sections.roadmap.phases.length} phases</span>
              </div>
              <div className="space-y-4">
                {sections.roadmap.phases.map((phase) => (
                  <div key={phase.name} className="space-y-2">
                    <p className="text-xs font-bold text-text-main">{phase.name}</p>
                    {rows.filter((r) => r.phase === phase.name).map((row) => (
                      <div key={row.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-main bg-bg-secondary/60 px-3 py-2 text-xs">
                        <label className="flex flex-1 cursor-pointer items-center gap-2.5">
                          <input type="checkbox" checked={row.selected} onChange={() => setRows((p) => p.map((x) => (x.id === row.id ? { ...x, selected: !x.selected } : x)))} className="h-4 w-4 accent-accent-primary" />
                          <span className="font-medium text-text-main">{row.title}</span>
                        </label>
                        <div className="flex items-center gap-2">
                          <select value={row.assignee} onChange={(e) => setRows((p) => p.map((x) => (x.id === row.id ? { ...x, assignee: e.target.value } : x)))} className="rounded-lg border border-border-main bg-input-bg px-2 py-1 text-xs text-text-main">
                            {members.map((m) => <option key={m} value={m}>{m}</option>)}
                          </select>
                          <span className="rounded-md border border-border-main bg-bg-card px-2 py-0.5 text-[11px] text-text-muted">{row.windowLabel}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <div className="space-y-2 border-t border-border-main pt-4 text-xs">
                <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={setDueDates} onChange={(e) => setSetDueDates(e.target.checked)} className="h-4 w-4 accent-accent-primary" /> Set due dates from the roadmap</label>
                <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={keepLinked} onChange={(e) => setKeepLinked(e.target.checked)} className="h-4 w-4 accent-accent-primary" /> Keep the blueprint linked as a read-only reference</label>
              </div>
              <div className="rounded-xl border border-warning-border bg-warning-bg px-4 py-2.5 text-xs text-warning-text">
                Approving locks this blueprint as Revision {record.revision}. Later edits create a new revision, and tasks already in Workspace stay unchanged.
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="button" disabled={!isAllReviewed || selectedRows.length === 0 || isBusy} onClick={() => setIsConfirmOpen(true)}>Approve blueprint and send to Workspace</Button>
                <Button type="button" variant="secondary" disabled={isBusy} onClick={() => void submitApprove("save_only")}>Save without sending</Button>
              </div>
            </section>
          </div>
        )}
      </div>
      <HandoffConfirmModal
        isOpen={isConfirmOpen} projectName={projectContext.projectName} taskCount={selectedRows.length}
        phaseCount={sections.roadmap.phases.length} revision={record.revision} setDueDates={setDueDates}
        keepLinked={keepLinked} isBusy={isBusy} onConfirm={() => void submitApprove("approve_and_send")} onCancel={() => setIsConfirmOpen(false)}
      />
    </div>
    </BlueprintErrorBoundary>
  );
}
