import type { ProjectValidationReport } from "@/lib/project-validator/types";

export function ValidatorFeaturesSkills({ report }: { report: ProjectValidationReport }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section
        aria-labelledby="features-scope-heading"
        className="hp-fade-up hp-stagger-4 space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
      >
        <h3 id="features-scope-heading" className="text-base font-bold text-text-main">
          3. Feature Prioritization
        </h3>
        <p className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5 text-xs leading-relaxed text-text-secondary">
          {report.features.mvp_summary}
        </p>

        <div className="space-y-3 text-xs">
          <div>
            <p className="font-semibold text-accent-primary">Must-have for MVP</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-main">
              {report.features.must_have.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </div>

          {report.features.optional.length > 0 && (
            <div>
              <p className="font-semibold text-text-main">Optional if time allows</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
                {report.features.optional.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>
          )}

          {report.features.postpone_or_remove.length > 0 && (
            <div>
              <p className="font-semibold text-warning-text">Postpone or remove</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
                {report.features.postpone_or_remove.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="skills-plan-heading"
        className="hp-fade-up hp-stagger-4 space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
      >
        <h3 id="skills-plan-heading" className="text-base font-bold text-text-main">
          4. Skills &amp; Learning Plan
        </h3>

        <div className="space-y-3 text-xs">
          <div>
            <p className="font-semibold text-text-main">Required skills</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {report.skills.required.map((skill) => (
                <span key={skill} className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-[11px] text-text-main">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="font-semibold text-accent-primary">Available (from your input)</p>
            {report.skills.available.length > 0 ? (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {report.skills.available.map((skill) => (
                  <span key={skill} className="rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent-primary">
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-text-muted">
                No team skills were entered. Add skills in Optional details to match existing strengths.
              </p>
            )}
          </div>

          {report.skills.missing.length > 0 && (
            <div>
              <p className="font-semibold text-warning-text">Skills to cover or learn</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {report.skills.missing.map((skill) => (
                  <span key={skill} className="rounded-full border border-warning-border bg-warning-bg px-2.5 py-0.5 text-[11px] text-warning-text">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {report.skills.learning_plan.length > 0 && (
            <div>
              <p className="font-semibold text-text-main">Focused learning plan</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
                {report.skills.learning_plan.map((step) => <li key={step}>{step}</li>)}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
