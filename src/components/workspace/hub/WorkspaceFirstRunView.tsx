"use client";

import * as React from "react";
import type { WorkspaceHubData } from "@/lib/workspace/types";
import { WorkspaceBeforeStartCard } from "./WorkspaceBeforeStartCard";
import { WorkspaceBlueprintSelectCard } from "./WorkspaceBlueprintSelectCard";
import { WorkspaceManualCreateCard } from "./WorkspaceManualCreateCard";

interface WorkspaceFirstRunViewProps {
  data: WorkspaceHubData;
  isPreparing: boolean;
  isCheckingSetup: boolean;
  manualNameRef: React.RefObject<HTMLInputElement | null>;
  onCheckAgain: () => void;
  onConfirmImport: (blueprintId: string) => void;
  onCreateStart: (title: string) => void;
  onCreateFail: (message: string) => void;
  onCreated: (projectId: string) => void;
}

const STEPS = [
  { num: 1, title: "Import your approved blueprint", desc: "Roadmap tasks, milestones and documents arrive ready to use." },
  { num: 2, title: "Assign work to your team", desc: "Tasks go to real members from Team Hub." },
  { num: 3, title: "Track progress and submit", desc: "Follow blockers, deadlines and a final checklist." },
];

export function WorkspaceFirstRunView({
  data, isPreparing, isCheckingSetup, manualNameRef, onCheckAgain, onConfirmImport, onCreateStart, onCreateFail, onCreated,
}: WorkspaceFirstRunViewProps) {
  const deadlineInputRef = React.useRef<HTMLInputElement | null>(null);
  const [enteredDeadline, setEnteredDeadline] = React.useState("");

  const hasApprovedBlueprint = data.blueprints.some((b) => b.status === "approved");
  const hasKnownDeadline = Boolean(enteredDeadline.trim());

  const focusDeadline = () => {
    deadlineInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    deadlineInputRef.current?.focus();
  };

  return (
    <div className="space-y-6">
      <section style={{ animationDelay: "60ms" }} className="hp-hub-enter grid gap-6 rounded-2xl border border-accent-primary/45 bg-accent-soft/20 p-6 shadow-[var(--shadow-card)] lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div className="space-y-2">
          <p className="text-[11px] font-bold tracking-wider text-accent-primary uppercase">No workspace projects yet</p>
          <h2 className="text-xl font-bold text-text-main sm:text-2xl">Start your first workspace</h2>
          <p className="max-w-md text-xs leading-relaxed text-text-secondary sm:text-sm">
            Planning is done in Project Builder. This is where your team builds, tracks and submits the project.
          </p>
        </div>

        <ol className="space-y-3">
          {STEPS.map((st) => (
            <li key={st.num} className="flex items-start gap-3">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-primary text-xs font-bold text-accent-primary-fg">{st.num}</span>
              <div>
                <p className="text-xs font-bold text-text-main">{st.title}</p>
                <p className="text-[11px] text-text-secondary">{st.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <WorkspaceBlueprintSelectCard blueprints={data.blueprints} isPreparing={isPreparing} onConfirmImport={onConfirmImport} />
        <WorkspaceManualCreateCard
          teams={data.teams}
          isAdmin={data.isAdmin}
          isPreparing={isPreparing}
          nameInputRef={manualNameRef}
          deadlineInputRef={deadlineInputRef}
          onDeadlineChanged={setEnteredDeadline}
          onCreateStart={onCreateStart}
          onCreateFail={onCreateFail}
          onCreated={onCreated}
        />
      </div>

      <WorkspaceBeforeStartCard
        hasTeam={data.teams.length > 0}
        hasApprovedBlueprint={hasApprovedBlueprint}
        hasKnownDeadline={hasKnownDeadline}
        isAdmin={data.isAdmin}
        setupHealth={data.setupHealth}
        isCheckingSetup={isCheckingSetup}
        onCheckAgain={onCheckAgain}
        onFocusDeadline={focusDeadline}
      />
    </div>
  );
}
