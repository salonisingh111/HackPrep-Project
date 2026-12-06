import { BookOpen, ShieldCheck, Users, Zap, type LucideIcon } from "lucide-react";

interface FeatureItem {
  label: string;
  icon: LucideIcon;
}

const FEATURES: readonly FeatureItem[] = [
  { label: "AI-Powered Project Planning", icon: Zap },
  { label: "Find Your Team", icon: Users },
  { label: "Curated Developer Resources", icon: BookOpen },
  { label: "Track Project Progress", icon: ShieldCheck },
];

export function HeroFeatureStrip() {
  return (
    <div
      aria-label="Key HackPrep capabilities"
      className="mx-auto mt-6 w-[min(92vw,1340px)] border-y border-[#9BEBC7]/15 bg-[#0B1511]/45 backdrop-blur-sm lg:mt-4"
    >
      <div className="grid grid-cols-1 divide-y divide-[#9BEBC7]/10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-[#9BEBC7]/12">
        {FEATURES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-center gap-3 px-4 py-3 sm:px-5 lg:justify-center"
            >
              <Icon className="h-4 w-4 shrink-0 text-[#62E6AE]" aria-hidden="true" />
              <span className="text-xs font-medium tracking-wide text-[#A5B0AA] sm:text-sm">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
