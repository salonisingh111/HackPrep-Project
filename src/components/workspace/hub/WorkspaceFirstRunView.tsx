"use client";

import { ArrowRight, FolderPlus, Layers } from "lucide-react";
import type { ImportableBlueprintSummary } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";

interface WorkspaceFirstRunViewProps {
  blueprints: ImportableBlueprintSummary[];
  onOpenImport: () => void;
  onOpenManual: () => void;
}

const FEATURES = [
  { title: "Board", desc: "Manage tasks and their status." },
  { title: "Timeline", desc: "Track milestones and deadlines." },
  { title: "Docs", desc: "Organize project documentation." },
  { title: "Activity", desc: "Follow team progress." },
  { title: "Submission", desc: "Prepare the final submission checklist." },
] as const;

export function WorkspaceFirstRunView({
  blueprints,
  onOpenImport,
  onOpenManual,
}: WorkspaceFirstRunViewProps) {
  const approvedCount = blueprints.filter((b) => b.status === "approved").length;

  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2">
        <section className="hp-fade-up hp-card-interactive flex flex-col justify-between gap-6 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-7">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent-primary/25 bg-accent-soft text-accent-primary">
                <Layers className="h-5 w-5" aria-hidden="true" />
              </span>
              {approvedCount > 0 && (
                <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-primary">
                  {approvedCount} approved
                </span>
              )}
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-text-main">Import a Blueprint</h2>
              <p className="text-sm leading-relaxed text-text-secondary">
                Start with your approved project plan, tasks and milestones.
              </p>
            </div>
          </div>

          <Button type="button" onClick={onOpenImport} className="w-full justify-center active:scale-[0.98] sm:w-auto sm:self-start">
            View available blueprints
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </section>

        <section
          style={{ animationDelay: "60ms" }}
          className="hp-fade-up hp-card-interactive flex flex-col justify-between gap-6 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-7"
        >
          <div className="space-y-4">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border-main bg-bg-secondary text-text-main">
              <FolderPlus className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-text-main">Start from Scratch</h2>
              <p className="text-sm leading-relaxed text-text-secondary">
                Create a workspace and organize your project yourself.
              </p>
            </div>
          </div>

          <Button type="button" variant="secondary" onClick={onOpenManual} className="w-full justify-center active:scale-[0.98] sm:w-auto sm:self-start">
            Create project
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </section>
      </div>

      <section style={{ animationDelay: "120ms" }} className="hp-fade-up space-y-3 pt-1">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          What your workspace includes
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURES.map((item) => (
            <div key={item.title} className="rounded-xl border border-border-main bg-bg-card p-4">
              <h3 className="text-xs font-semibold text-text-main">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
