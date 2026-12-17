"use client";

import * as React from "react";
import type {
  BlueprintSectionStatus,
  BlueprintSections,
  RoadmapTaskItem,
  TeamMemberPlan,
} from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SectionHeaderBar } from "./SectionHeaderBar";

interface TeamSectionProps {
  team: BlueprintSections["team"];
  roadmap: BlueprintSections["roadmap"];
  status: BlueprintSectionStatus;
  isOutdated: boolean;
  isRegenerating: boolean;
  isHighlighted: boolean;
  isReadOnly: boolean;
  onMarkReviewed: () => void;
  onUpdateTeam: (next: BlueprintSections["team"]) => void;
  onOpenContextForSkills: () => void;
  onRegenerate: () => void;
}

export function TeamSection({
  team,
  roadmap,
  status,
  isOutdated,
  isRegenerating,
  isHighlighted,
  isReadOnly,
  onMarkReviewed,
  onUpdateTeam,
  onOpenContextForSkills,
  onRegenerate,
}: TeamSectionProps) {
  const [isReassigning, setIsReassigning] = React.useState(false);

  const taskMap = React.useMemo(() => {
    const map = new Map<string, RoadmapTaskItem>();
    for (const ph of roadmap.phases) {
      for (const t of ph.tasks) map.set(t.id, t);
    }
    return map;
  }, [roadmap]);

  const moveTask = (taskId: string, fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx) return;
    const nextMembers: TeamMemberPlan[] = team.members.map((m, idx) => {
      if (idx === fromIdx) return { ...m, task_ids: m.task_ids.filter((id) => id !== taskId) };
      if (idx === toIdx) return { ...m, task_ids: [...m.task_ids, taskId] };
      return m;
    });
    onUpdateTeam({ ...team, members: nextMembers });
  };

  const renameMember = (idx: number, patch: Partial<TeamMemberPlan>) => {
    onUpdateTeam({
      ...team,
      members: team.members.map((m, i) => (i === idx ? { ...m, ...patch } : m)),
    });
  };

  return (
    <section
      id="bp-team"
      aria-labelledby="bp-team-h"
      className={cn(
        "space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]",
        isRegenerating && "opacity-60",
        isHighlighted && "hp-changed-flash"
      )}
    >
      <SectionHeaderBar
        num={6} title="Team task distribution" headingId="bp-team-h"
        tagText={`${team.members.length} ${team.members.length === 1 ? "member" : "members"}`}
        status={status} isOutdated={isOutdated} isEditing={isReassigning}
        isRegenerating={isRegenerating} isReadOnly={isReadOnly}
        onMarkReviewed={onMarkReviewed} onToggleEdit={() => setIsReassigning((p) => !p)} onRegenerate={onRegenerate}
      />

      <div className="grid gap-3 md:grid-cols-3 text-xs">
        {team.members.map((member, mIdx) => (
          <div key={mIdx} className="space-y-2.5 rounded-xl border border-border-main bg-bg-secondary/60 p-4">
            <div className="flex items-center justify-between gap-2">
              {isReassigning ? (
                <Input aria-label="Member name" value={member.label} onChange={(e) => renameMember(mIdx, { label: e.target.value })} className="h-8 text-xs font-bold" />
              ) : (
                <p className="text-sm font-bold text-text-main">{member.label}</p>
              )}
              <span className="shrink-0 rounded-full border border-border-main bg-bg-card px-2 py-0.5 text-[10px] font-semibold text-text-secondary">
                {member.task_ids.length} tasks
              </span>
            </div>

            {isReassigning ? (
              <Input aria-label="Member role" value={member.role} onChange={(e) => renameMember(mIdx, { role: e.target.value })} className="h-8 text-xs" />
            ) : (
              <div className="rounded-lg border border-border-main bg-bg-card px-2.5 py-1.5 font-medium text-text-secondary">
                {member.role}
              </div>
            )}

            <ul className="space-y-1.5">
              {member.task_ids.map((tid) => {
                const task = taskMap.get(tid);
                if (!task) return null;
                return (
                  <li key={tid} className="space-y-1 text-text-main">
                    <span>• {task.title}</span>
                    {!isReadOnly && isReassigning && team.members.length > 1 && (
                      <select
                        aria-label={`Reassign ${task.title}`}
                        value={mIdx}
                        onChange={(e) => moveTask(tid, mIdx, Number(e.target.value))}
                        className="block w-full rounded border border-border-main bg-input-bg px-2 py-1 text-[11px] text-text-main"
                      >
                        {team.members.map((opt, oIdx) => (
                          <option key={oIdx} value={oIdx}>Move to {opt.label}</option>
                        ))}
                      </select>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
        <span>{team.suggestions_note}</span>
        {!isReadOnly && !team.skills_provided && (
          <Button type="button" variant="secondary" size="sm" onClick={onOpenContextForSkills}>
            Add team skills
          </Button>
        )}
      </div>
    </section>
  );
}
