import { Sparkles } from "lucide-react";

export function UniverseCoreNode() {
  return (
    <div className="relative z-10 flex items-center justify-center">
      {/* Outer sculpted aura rings */}
      <div
        aria-hidden="true"
        className="absolute h-48 w-48 rounded-full border border-[#62E6AE]/20 bg-[radial-gradient(circle,rgba(98,230,174,0.12)_0%,transparent_72%)] sm:h-52 sm:w-52"
      />
      <div
        aria-hidden="true"
        className="absolute h-40 w-40 rounded-full border border-[#9BEBC7]/25 sm:h-44 sm:w-44"
      />

      {/* Sculpted circular 3D-inspired central orb */}
      <div className="hp-float-slow relative flex h-36 w-36 flex-col items-center justify-center rounded-full border border-[#62E6AE]/55 bg-[radial-gradient(circle_at_35%_28%,#1A3328_0%,#0B1511_58%,#050B09_100%)] px-4 text-center shadow-[0_0_48px_rgba(98,230,174,0.22),inset_0_1px_16px_rgba(155,235,199,0.18)] sm:h-40 sm:w-40">
        <span className="mb-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#62E6AE]/45 bg-[#050B09]/85 text-[#62E6AE]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        </span>

        <span className="text-[11px] font-bold tracking-[0.14em] text-[#F4F5F2]">
          HACKPREP PROJECT
        </span>
        <span className="mt-1 text-[11px] leading-tight text-[#9BEBC7]">
          One Connected Project. Every Step.
        </span>
      </div>
    </div>
  );
}
