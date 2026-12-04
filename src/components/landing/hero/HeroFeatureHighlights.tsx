import { BookOpen, ShieldCheck, Users, Zap, type LucideIcon } from "lucide-react";

interface FeatureHighlight {
  label: string;
  icon: LucideIcon;
}

const HIGHLIGHTS: readonly FeatureHighlight[] = [
  { label: "AI-Powered Project Planning", icon: Zap },
  { label: "Find Your Team", icon: Users },
  { label: "Curated Resources", icon: BookOpen },
  { label: "Track Progress", icon: ShieldCheck },
];

export function HeroFeatureHighlights() {
  return (
    <div
      aria-label="Key HackPrep capabilities"
      className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#9BEBC7]/12 pt-6 lg:grid-cols-4 lg:gap-0"
    >
      {HIGHLIGHTS.map((item, index) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className={`flex items-center gap-2.5 ${
              index > 0 ? "lg:border-l lg:border-[#9BEBC7]/15 lg:pl-4" : ""
            } ${index < HIGHLIGHTS.length - 1 ? "lg:pr-3" : ""}`}
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#62E6AE]/20 bg-[#101B16]/90 text-[#62E6AE]">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-xs font-medium leading-snug text-[#A5B0AA]">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
