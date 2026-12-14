"use client";

import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import type {
  ProjectValidationReport,
  ReadinessCheckName,
  ReadinessLevel,
} from "@/lib/project-validator/types";
import { cn } from "@/lib/utils";
import { useInViewOnce } from "./useInViewOnce";

const CHECK_TITLES: Record<ReadinessCheckName, string> = {
  problem_clarity: "Problem clarity",
  scope_fit: "Scope fit",
  skill_readiness: "Skill readiness",
  risk_control: "Risk control",
};

function levelBadgeTone(level: ReadinessLevel): string {
  if (level === 3) return "border-[#62C99A]/45 bg-[#62C99A]/15 text-[#62C99A]";
  if (level === 2) return "border-[#E5C185]/45 bg-[#B26B00]/20 text-[#F7C97E]";
  return "border-rose-400/45 bg-rose-500/20 text-rose-200";
}

function segmentColor(level: ReadinessLevel): string {
  if (level === 3) return "bg-[#62C99A]";
  if (level === 2) return "bg-[#E29A2E]";
  return "bg-rose-400";
}

export function ValidatorVerdictPanel({ report }: { report: ProjectValidationReport }) {
  const { ref, isVisible } = useInViewOnce<HTMLElement>(0.15);
  const columns = [
    { title: "What works", text: report.verdict.what_works },
    { title: "Fix first", text: report.verdict.fix_first },
    { title: "Build first", text: report.verdict.build_first },
    { title: "Avoid", text: report.verdict.avoid },
  ];

  return (
    <section
      ref={ref}
      aria-labelledby="verdict-panel-heading"
      className="hp-report-enter space-y-6 rounded-2xl border border-[#2B463B] bg-[#172B22] p-6 text-[#F4F7F4] shadow-[var(--shadow-card)] sm:p-7"
      style={{ animationDelay: "240ms" }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/12 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#62C99A]">
            Validation Verdict
          </p>
          <h2 id="verdict-panel-heading" className="text-2xl font-bold text-white">
            {report.verdict.label}
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-[#D0DDD6]">
            {report.overview.summary}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-medium text-[#D0DDD6]">
          <Info className="h-3.5 w-3.5 text-[#62C99A]" aria-hidden="true" />
          AI guidance, not verified fact
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {columns.map((col) => (
          <div key={col.title} className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#62C99A]">{col.title}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#EDF3EF]">{col.text}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white">Readiness Checks</h3>
          <p className="text-xs text-[#C4D3CB]">
            Scale: 1 blocked or oversized · 2 workable with fixes · 3 ready
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {report.readiness_checks.map((check, idx) => (
            <div
              key={check.name}
              data-visible={isVisible}
              className="hp-section-reveal flex flex-col justify-between rounded-xl border border-white/12 bg-white/5 p-4 transition-transform duration-150 hover:-translate-y-0.5"
              style={{ transitionDelay: `${idx * 60}ms` }}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-white">
                    {CHECK_TITLES[check.name]}
                  </span>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                      levelBadgeTone(check.level)
                    )}
                  >
                    {check.level === 3 ? (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    ) : check.level === 2 ? (
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                    )}
                    {check.level} · {check.label}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-1.5" aria-hidden="true">
                  {[1, 2, 3].map((step) => {
                    const isFilled = step <= check.level;
                    return (
                      <span key={step} className="h-1.5 overflow-hidden rounded-full bg-white/15">
                        {isFilled && isVisible && (
                          <span
                            className={cn("hp-seg-grow block h-full w-full", segmentColor(check.level))}
                            style={{ animationDelay: `${(step - 1) * 120}ms` }}
                          />
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#D0DDD6]">{check.reason}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
