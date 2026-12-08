"use client";

import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeProvider";

interface ThemeSwitcherProps {
  compact?: boolean;
  className?: string;
}

export function ThemeSwitcher({ compact = false, className }: ThemeSwitcherProps) {
  const { resolvedTheme, isMounted, setTheme } = useTheme();
  const isDark = !isMounted || resolvedTheme === "dark";
  const nextTheme = isDark ? "day" : "dark";
  const actionLabel = isDark ? "Day Theme" : "Night Mode";
  const ariaTitle = isDark ? "Switch to Day Theme" : "Switch to Night Mode";

  return (
    <button
      type="button"
      onClick={() => setTheme(nextTheme)}
      aria-label={ariaTitle}
      title={ariaTitle}
      className={cn(
        "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-border-main bg-bg-secondary text-xs font-medium text-text-main transition-colors duration-150 hover:border-accent-primary/45 hover:bg-bg-elevated hover:text-accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
        compact ? "w-11 px-0" : "px-3.5",
        className
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 shrink-0 text-accent-primary" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 shrink-0 text-accent-primary" aria-hidden="true" />
      )}
      {!compact && <span>{actionLabel}</span>}
    </button>
  );
}
