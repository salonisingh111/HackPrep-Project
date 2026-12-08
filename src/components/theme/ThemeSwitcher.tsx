"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme, type ThemePreference } from "./ThemeProvider";

interface ThemeSwitcherProps {
  compact?: boolean;
  className?: string;
}

const OPTIONS: readonly { value: ThemePreference; label: string; icon: typeof Moon }[] = [
  { value: "dark", label: "Dark", icon: Moon },
  { value: "day", label: "Day", icon: Sun },
  { value: "system", label: "System", icon: Monitor },
];

export function ThemeSwitcher({ compact = false, className }: ThemeSwitcherProps) {
  const { theme, isMounted, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Theme preference"
      className={cn(
        "inline-flex items-center rounded-lg border border-border-main bg-bg-secondary p-1",
        className
      )}
    >
      {OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const isSelected = isMounted && theme === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => setTheme(opt.value)}
            aria-pressed={isSelected}
            aria-label={`${opt.label} theme`}
            title={`${opt.label} theme`}
            className={cn(
              "inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors duration-150",
              isSelected
                ? "bg-bg-card text-accent-primary shadow-xs"
                : "text-text-secondary hover:text-text-main"
            )}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {!compact && <span className="hidden sm:inline">{opt.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
