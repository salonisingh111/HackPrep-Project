"use client";

import { ArrowRight } from "lucide-react";
import type { ProjectValidationReport } from "@/lib/project-validator/types";
import { cn } from "@/lib/utils";
import { useInViewOnce } from "./useInViewOnce";

interface ValidatorFeaturesSectionProps {
  features: ProjectValidationReport["features"];
  isReadOnly?: boolean;
  isHighlighted?: boolean;
  onMoveToOptional?: (title: string) => void;
}

export function ValidatorFeaturesSection({
  features,
  isReadOnly = false,
  isHighlighted = false,
  onMoveToOptional,
}: ValidatorFeaturesSectionProps) {
  const sec3 = useInViewOnce<HTMLElement>(0.15);

  return (
    <section
      id="sec-features"
      ref={sec3.ref}
      data-visible={sec3.isVisible}
      aria-labelledby="sec-3-heading"
      className={cn(
        "hp-section-reveal space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]",
        isHighlighted && "hp-changed-flash"
      )}
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-primary text-xs font-bold text-accent-primary-fg">3</span>
        <h3 id="sec-3-heading" className="text-base font-bold text-text-main">Feature Prioritisation</h3>
      </div>

      <p className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5 text-xs leading-relaxed text-text-secondary">
        {features.mvp_summary}
      </p>

      <div className="grid gap-4 md:grid-cols-3 text-xs">
        <div className="rounded-xl border border-border-main bg-bg-secondary/40 p-4">
          <p className="font-semibold text-accent-primary">Must-have (MVP)</p>
          <ul className="mt-2 space-y-2 text-text-main">
            {features.must_have.map((f) => (
              <li key={f.title} className="space-y-1 rounded-lg border border-border-main/60 bg-bg-card p-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium">{f.title}</span>
                  <span className="shrink-0 rounded-full border border-border-main bg-bg-secondary px-2 py-0.5 text-[10px] text-text-secondary">{f.effort}</span>
                </div>
                {!isReadOnly && onMoveToOptional && features.must_have.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onMoveToOptional(f.title)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-accent-primary hover:underline"
                  >
                    Move to optional <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border-main bg-bg-secondary/40 p-4">
          <p className="font-semibold text-text-main">Optional</p>
          {features.optional.length > 0 ? (
            <ul className="mt-2 space-y-1.5 text-text-secondary">
              {features.optional.map((f) => (
                <li key={f.title} className="flex items-start justify-between gap-2">
                  <span>• {f.title}</span>
                  <span className="shrink-0 text-[10px] text-text-muted">{f.effort}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1.5 text-text-muted">None listed.</p>
          )}
        </div>

        <div className="rounded-xl border border-border-main bg-bg-secondary/40 p-4">
          <p className="font-semibold text-warning-text">Postpone or remove</p>
          {features.postpone_or_remove.length > 0 ? (
            <ul className="mt-2 space-y-1.5 text-text-secondary">
              {features.postpone_or_remove.map((f) => (
                <li key={f.title} className="flex items-start justify-between gap-2">
                  <span>• {f.title}</span>
                  <span className="shrink-0 text-[10px] text-text-muted">{f.effort}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1.5 text-text-muted">No cuts required.</p>
          )}
        </div>
      </div>
    </section>
  );
}
