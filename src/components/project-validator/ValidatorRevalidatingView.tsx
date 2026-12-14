"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

const REVALIDATE_STAGES = [
  "Reading your changes",
  "Re-checking constraints",
  "Updating your report",
] as const;

export function ValidatorRevalidatingView() {
  const [stageIdx, setStageIdx] = React.useState(0);

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev < REVALIDATE_STAGES.length - 1 ? prev + 1 : prev));
    }, 2000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div aria-live="polite" aria-busy="true" className="mx-auto max-w-[1160px] space-y-6">
      <div className="rounded-2xl border border-[#2B463B] bg-[#172B22] p-6 text-[#F4F7F4] shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-[#62C99A]" aria-hidden="true" />
            <div>
              <p className="text-base font-bold text-white">{REVALIDATE_STAGES[stageIdx]}...</p>
              <p className="text-xs text-[#D0DDD6]">
                Comparing updated draft against constraints and building the new revision.
              </p>
            </div>
          </div>

          <ol className="flex flex-wrap items-center gap-2 text-xs">
            {REVALIDATE_STAGES.map((stage, idx) => (
              <li
                key={stage}
                className={
                  idx <= stageIdx
                    ? "rounded-full border border-[#62C99A]/45 bg-[#62C99A]/15 px-3 py-1 font-semibold text-[#62C99A]"
                    : "rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[#C4D3CB]"
                }
              >
                {idx + 1}. {stage}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-white/8" />
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className="hidden h-72 animate-pulse rounded-2xl border border-border-main bg-bg-card lg:block" />
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl border border-border-main bg-bg-card" />
          ))}
        </div>
      </div>
    </div>
  );
}
