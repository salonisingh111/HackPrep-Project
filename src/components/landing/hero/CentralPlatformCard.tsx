import { Sparkles } from "lucide-react";

export function CentralPlatformCard() {
  return (
    <div className="hp-float-slow relative z-10 mx-auto w-full max-w-[270px] sm:max-w-[295px]">
      <div
        className="rounded-2xl border border-[#62E6AE]/40 bg-gradient-to-b from-[#101B16]/95 to-[#050B09]/95 p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.72),0_0_40px_rgba(98,230,174,0.14)] backdrop-blur-xl md:[transform:perspective(1100px)_rotateY(-5deg)_rotateX(3deg)]"
      >
        {/* Subtle top screen bezel bar */}
        <div
          aria-hidden="true"
          className="mx-auto mb-5 flex w-14 items-center justify-center gap-1.5 rounded-full bg-[#0B1511] px-2.5 py-1 border border-[#9BEBC7]/15"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#62E6AE]" />
          <span className="h-1 w-6 rounded-full bg-[#9BEBC7]/25" />
        </div>

        {/* HackPrep Emblem */}
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#62E6AE]/45 bg-[radial-gradient(circle_at_35%_35%,rgba(98,230,174,0.32),rgba(11,21,17,0.95))] text-[#62E6AE] shadow-[0_0_24px_rgba(98,230,174,0.28)]">
          <Sparkles className="h-7 w-7" aria-hidden="true" />
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-[#F4F5F2]">HackPrep</h2>
        <p className="mt-1.5 text-xs font-medium tracking-wide text-[#9BEBC7]">
          Plan · Collaborate · Build
        </p>
      </div>
    </div>
  );
}
