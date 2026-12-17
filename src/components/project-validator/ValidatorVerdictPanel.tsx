"use client";

import { Info, Layers } from "lucide-react";
import type { ProjectValidationReport, ReadinessCheckName } from "@/lib/project-validator/types";
import { cn } from "@/lib/utils";
import { STATUS_VISUAL_MAP, toneFromReadinessLevel } from "./status-styles";
import { useInViewOnce } from "./useInViewOnce";

const CHECK_TITLES: Record<ReadinessCheckName, string> = {
  problem_clarity: "Problem clarity",
  scope_fit: "Scope fit",
  skill_readiness: "Skill readiness",
  risk_control: "Risk control",
};

interface ValidatorVerdictPanelProps {
  report: ProjectValidationReport;
  changedChecks?: string[];
}

export function ValidatorVerdictPanel({ report, changedChecks = [] }: ValidatorVerdictPanelProps) {
  const { ref, isVisible } = useInViewOnce<HTMLElement>(0.15);
  const columns = [
    { title: "What works", items: report.verdict.what_works },
    { title: "Fix first", items: report.verdict.fix_first },
    { title: "Build first", items: report.verdict.build_first },
    { title: "Avoid", items: report.verdict.avoid },
  ];

  const assessedChecks = report.readiness_checks.filter((c) => c.level !== null);
  const readyCount = assessedChecks.filter((c) => c.level === 3).length;

  return (
    <section
      ref={ref}
      aria-labelledby="verdict-panel-heading"
      className="hp-report-enter space-y-6 rounded-2xl border border-[#2B463B] bg-[#172B22] p-6 text-[#F4F7F4] shadow-[var(--shadow-card)] sm:p-7"
      style={{ animationDelay: "240ms" }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/12 pb-5">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#62C99A]">
            Verdict on your submitted idea
          </p>
          <h2 id="verdict-panel-heading" className="text-2xl font-bold text-white">
            {report.verdict.label}
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-[#E3ECE7]">
            {report.verdict.original_idea_assessment}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-medium text-[#D0DDD6]">
          <Info className="h-3.5 w-3.5 text-[#62C99A]" aria-hidden="true" />
          AI guidance, not verified fact
        </span>
      </div>

      <div className="rounded-xl border border-[#62C99A]/30 bg-white/6 p-4">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#62C99A]">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          Recommended MVP (Scoped Alternative)
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-[#EDF3EF]">
          {report.verdict.recommended_mvp_summary}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {columns.map((col) => (
          <div key={col.title} className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#62C99A]">{col.title}</p>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#EDF3EF]">
              {col.items.map((line) => <li key={line}>• {line}</li>)}
            </ul>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white">
            Readiness Checks ({readyCount}/{assessedChecks.length} assessed checks ready)
          </h3>
          <p className="text-xs text-[#C4D3CB]">
            Scale: 1 blocked or oversized · 2 workable with fixes · 3 ready
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {report.readiness_checks.map((check, idx) => {
            const tone = toneFromReadinessLevel(check.level);
            const visual = STATUS_VISUAL_MAP[tone];
            const StatusIcon = visual.icon;
            const isChanged = changedChecks.includes(check.name);

            return (
              <div
                key={check.name}
                data-visible={isVisible}
                className={cn(
                  "hp-section-reveal flex flex-col justify-between rounded-xl border border-white/12 bg-white/5 p-4",
                  isChanged && "ring-2 ring-[#62C99A]"
                )}
                style={{ transitionDelay: `${idx * 60}ms` }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-white">{CHECK_TITLES[check.name]}</span>
                    <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold", check.level === null ? "border-white/20 bg-white/10 text-[#D0DDD6]" : visual.badgeClass)}>
                      <StatusIcon className="h-3 w-3" aria-hidden="true" />
                      {check.label}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#D0DDD6]">{check.reason}</p>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-1.5" aria-hidden="true">
                  {[1, 2, 3].map((seg) => (
                    <span key={seg} className="h-1.5 overflow-hidden rounded-full bg-white/15">
                      {isVisible && check.level !== null && check.level >= seg && (
                        <span
                          className={cn("hp-seg-grow block h-full w-full rounded-full", visual.barClass)}
                          style={{ animationDelay: `${idx * 120 + seg * 100}ms` }}
                        />
                      )}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
