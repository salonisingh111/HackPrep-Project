import { BookOpen, Lightbulb, Users, type LucideIcon } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";

interface HighlightItem {
  label: string;
  icon: LucideIcon;
}

const HIGHLIGHTS: readonly HighlightItem[] = [
  { label: "Plan Your Next Big Idea", icon: Lightbulb },
  { label: "Find Your Team", icon: Users },
  { label: "Access Resources", icon: BookOpen },
];

export function LoginBrandingColumn() {
  return (
    <div className="space-y-6 sm:space-y-7">
      <BrandLogo />

      <div className="space-y-4">
        <h1 className="text-4xl font-bold tracking-[-0.03em] text-text-main sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
          <span className="block">Build Ideas.</span>
          <span className="block">Create Projects.</span>
          <span className="block bg-gradient-to-r from-accent-primary to-accent-secondary bg-clip-text text-transparent">
            Make Things Happen.
          </span>
        </h1>

        <p className="max-w-md text-base leading-relaxed text-text-secondary sm:text-lg">
          Your complete hackathon preparation and project development workspace.
        </p>
      </div>

      <ul
        aria-label="HackPrep highlights"
        className="flex flex-col gap-3 border-t border-border-main pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-0"
      >
        {HIGHLIGHTS.map((item, index) => {
          const Icon = item.icon;
          return (
            <li
              key={item.label}
              className={`flex items-center gap-2 text-xs font-medium text-text-secondary sm:text-sm ${
                index > 0 ? "sm:border-l sm:border-border-main sm:pl-4" : ""
              } ${index < HIGHLIGHTS.length - 1 ? "sm:pr-4" : ""}`}
            >
              <Icon className="h-4 w-4 shrink-0 text-accent-primary" aria-hidden="true" />
              <span>{item.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
