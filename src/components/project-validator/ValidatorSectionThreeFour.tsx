"use client";

import type { ProjectValidationReport } from "@/lib/project-validator/types";
import { cn } from "@/lib/utils";
import { useInViewOnce } from "./useInViewOnce";

export function ValidatorSectionThreeFour({
  report,
  isFeaturesHighlighted = false,
}: {
  report: ProjectValidationReport;
  isFeaturesHighlighted?: boolean;
}) {
  const sec3 = useInViewOnce<HTMLElement>(0.15);
  const sec4 = useInViewOnce<HTMLElement>(0.15);

  return (
    <>
      <section
        id="sec-features"
        ref={sec3.ref}
        data-visible={sec3.isVisible}
        aria-labelledby="sec-3-heading"
        className={cn(
          "hp-section-reveal space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]",
          isFeaturesHighlighted && "hp-changed-flash"
        )}
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-primary text-xs font-bold text-accent-primary-fg">
            3
          </span>
          <h3 id="sec-3-heading" className="text-base font-bold text-text-main">
            Feature Prioritisation
          </h3>
        </div>

        <p className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5 text-xs leading-relaxed text-text-secondary">
          {report.features.mvp_summary}
        </p>

        <div className="grid gap-4 md:grid-cols-3 text-xs">
          <div className="rounded-xl border border-border-main bg-bg-secondary/40 p-4">
            <p className="font-semibold text-accent-primary">Must-have (MVP)</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-main">
              {report.features.must_have.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </div>

          <div className="rounded-xl border border-border-main bg-bg-secondary/40 p-4">
            <p className="font-semibold text-text-main">Optional</p>
            {report.features.optional.length > 0 ? (
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
                {report.features.optional.map((f) => <li key={f}>{f}</li>)}
              </ul>
            ) : (
              <p className="mt-1.5 text-text-muted">None listed.</p>
            )}
          </div>

          <div className="rounded-xl border border-border-main bg-bg-secondary/40 p-4">
            <p className="font-semibold text-warning-text">Postpone or remove</p>
            {report.features.postpone_or_remove.length > 0 ? (
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
                {report.features.postpone_or_remove.map((f) => <li key={f}>{f}</li>)}
              </ul>
            ) : (
              <p className="mt-1.5 text-text-muted">No cuts required.</p>
            )}
          </div>
        </div>
      </section>

      <section
        id="sec-skills"
        ref={sec4.ref}
        data-visible={sec4.isVisible}
        aria-labelledby="sec-4-heading"
        className="hp-section-reveal space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-primary text-xs font-bold text-accent-primary-fg">
            4
          </span>
          <h3 id="sec-4-heading" className="text-base font-bold text-text-main">
            Skill Gap Analysis
          </h3>
        </div>

        <div className="grid gap-4 md:grid-cols-2 text-xs">
          <div className="space-y-3">
            <div>
              <p className="font-semibold text-text-main">Required skills</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {report.skills.required.map((s) => (
                  <span key={s} className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-[11px] text-text-main">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="font-semibold text-accent-primary">Available (entered by you)</p>
              {report.skills.available.length > 0 ? (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {report.skills.available.map((s) => (
                    <span key={s} className="rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent-primary">
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-text-muted">
                  No team skills were provided. Enter team skills in Edit details to compare coverage.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <p className="font-semibold text-warning-text">Missing or unverified skills</p>
              {report.skills.missing.length > 0 ? (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {report.skills.missing.map((s) => (
                    <span key={s} className="rounded-full border border-warning-border bg-warning-bg px-2.5 py-0.5 text-[11px] text-warning-text">
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-text-muted">No missing skills flagged.</p>
              )}
            </div>

            <div>
              <p className="font-semibold text-text-main">Learning plan</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
                {report.skills.learning_plan.map((step) => <li key={step}>{step}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
