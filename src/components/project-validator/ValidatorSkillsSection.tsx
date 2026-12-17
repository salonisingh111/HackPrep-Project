"use client";

import type { ProjectValidationReport } from "@/lib/project-validator/types";
import { InlineSkillEditor } from "./InlineSkillEditor";
import { useInViewOnce } from "./useInViewOnce";

interface ValidatorSkillsSectionProps {
  skills: ProjectValidationReport["skills"];
  enteredTeamSkills: string[];
  isReadOnly?: boolean;
  onSaveTeamSkills?: (skills: string[]) => void;
}

export function ValidatorSkillsSection({
  skills,
  enteredTeamSkills,
  isReadOnly = false,
  onSaveTeamSkills,
}: ValidatorSkillsSectionProps) {
  const sec4 = useInViewOnce<HTMLElement>(0.15);
  const hasSkills = enteredTeamSkills.length > 0;

  return (
    <section
      id="sec-skills"
      ref={sec4.ref}
      data-visible={sec4.isVisible}
      aria-labelledby="sec-4-heading"
      className="hp-section-reveal space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-primary text-xs font-bold text-accent-primary-fg">4</span>
        <h3 id="sec-4-heading" className="text-base font-bold text-text-main">Skill Gap Analysis</h3>
      </div>

      <div className="grid gap-4 md:grid-cols-2 text-xs">
        <div className="space-y-3">
          <div>
            <p className="font-semibold text-text-main">Required skills</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {skills.required.map((s) => (
                <span key={s} className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-[11px] text-text-main">{s}</span>
              ))}
            </div>
          </div>
          {hasSkills && (
            <div>
              <p className="font-semibold text-accent-primary">Available (entered by you)</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {enteredTeamSkills.map((s) => (
                  <span key={s} className="rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent-primary">{s}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3">
          {hasSkills ? (
            <div>
              <p className="font-semibold text-warning-text">Missing skills</p>
              {skills.missing.length > 0 ? (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {skills.missing.map((s) => (
                    <span key={s} className="rounded-full border border-warning-border bg-warning-bg px-2.5 py-0.5 text-[11px] text-warning-text">{s}</span>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-text-muted">No skill gaps flagged for entered team skills.</p>
              )}
            </div>
          ) : (
            !isReadOnly && onSaveTeamSkills && (
              <InlineSkillEditor existingSkills={enteredTeamSkills} onSaveSkills={onSaveTeamSkills} />
            )
          )}

          <div>
            <p className="font-semibold text-text-main">Learning plan</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
              {skills.learning_plan.map((step) => <li key={step}>{step}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
