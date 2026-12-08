"use client";

import * as React from "react";
import { useTheme, type ThemePreference } from "@/components/theme/ThemeProvider";
import type { DisplayDensity } from "@/lib/settings/types";
import { cn } from "@/lib/utils";
import { SettingsThemeCards } from "./SettingsThemeCards";

export function SettingsAppearanceSection() {
  const { theme, resolvedTheme, density, isMounted, setTheme, setDensity } = useTheme();
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const syncDisplayPref = async (nextTheme: ThemePreference, nextDensity: DisplayDensity) => {
    setFeedback(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "appearance",
          appearance: { theme: nextTheme, density: nextDensity },
        }),
      });
      if (res.ok) {
        setFeedback("Display preference synced to your workspace.");
      }
    } catch {
      // Local persistence already succeeded cleanly via ThemeProvider.
    }
  };

  return (
    <div className="hp-fade-up space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border-main pb-4">
        <div>
          <h2 className="text-lg font-bold text-text-main">Appearance & Display</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Choose how HackPrep renders across every workspace module.
          </p>
        </div>
        {isMounted && (
          <span className="rounded-full border border-border-main bg-bg-secondary px-3 py-1 text-xs font-medium text-accent-primary">
            Active: {resolvedTheme === "day" ? "Day Theme" : "Dark Theme"}
          </span>
        )}
      </header>

      <SettingsThemeCards
        selectedTheme={theme}
        isMounted={isMounted}
        onSelectTheme={(next) => {
          setTheme(next);
          void syncDisplayPref(next, density);
        }}
      />

      <div className="divide-y divide-border-main border-t border-border-main">
        <div className="flex flex-col justify-between gap-3 py-[var(--row-py,1rem)] sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-text-main">Interface Density</p>
            <p className="text-xs text-text-secondary">
              Adjust workspace padding and vertical row spacing across modules.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-border-main bg-bg-secondary p-1" role="group" aria-label="Interface density">
            {(["comfortable", "compact"] as const).map((mode) => {
              const isSelected = isMounted && density === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setDensity(mode);
                    void syncDisplayPref(theme, mode);
                  }}
                  className={cn(
                    "min-h-[36px] rounded-lg px-3.5 text-xs font-medium capitalize transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                    isSelected
                      ? "bg-accent-primary text-accent-primary-fg"
                      : "text-text-secondary hover:text-text-main"
                  )}
                >
                  {mode}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 py-[var(--row-py,1rem)] sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-text-main">Language</p>
            <p className="text-xs text-text-secondary">Only English is supported in the current release.</p>
          </div>
          <span className="w-fit rounded-lg border border-border-main bg-bg-secondary px-3 py-1.5 text-xs font-medium text-text-main">
            English (US)
          </span>
        </div>
      </div>

      {feedback && (
        <p className="text-xs font-medium text-accent-primary" role="status">
          {feedback}
        </p>
      )}
    </div>
  );
}
