import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { JourneyStage } from "./journey-data";

interface UniverseReadoutProps {
  activeStage: JourneyStage;
}

export function UniverseReadout({ activeStage }: UniverseReadoutProps) {
  const Icon = activeStage.icon;

  return (
    <div
      aria-live="polite"
      className="mx-auto mt-2 flex max-w-xl flex-col gap-2.5 border-t border-[#9BEBC7]/15 pt-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#62E6AE]/40 bg-[#101B16] text-[#62E6AE]">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="space-y-0.5">
          <p className="text-xs font-semibold tracking-wider text-[#9BEBC7]">
            {activeStage.step} — {activeStage.title} · {activeStage.contextTag}
          </p>
          <p className="text-xs leading-relaxed text-[#A5B0AA]">{activeStage.description}</p>
        </div>
      </div>

      <Link
        href={activeStage.moduleHref}
        className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-[#62E6AE]/35 bg-[#101B16]/90 px-4 text-xs font-semibold text-[#62E6AE] transition-colors duration-150 hover:border-[#62E6AE] hover:text-[#9BEBC7]"
      >
        Explore {activeStage.moduleName}
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}
