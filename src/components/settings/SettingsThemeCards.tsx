"use client";

import * as React from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import type { ThemePreference } from "@/components/theme/ThemeProvider";
import { cn } from "@/lib/utils";

const THEME_OPTIONS: readonly {
  value: ThemePreference;
  title: string;
  description: string;
  bgPreview: string;
  cardPreview: string;
  accentPreview: string;
  icon: typeof Moon;
}[] = [
  {
    value: "dark",
    title: "Dark Theme",
    description: "Deep emerald-black workspace tuned for focus.",
    bgPreview: "#050B09",
    cardPreview: "#101B16",
    accentPreview: "#62E6AE",
    icon: Moon,
  },
  {
    value: "day",
    title: "Day Theme",
    description: "Light blue canvas with crisp white cards, electric blue and cyan accents.",
    bgPreview: "#EAF1FF",
    cardPreview: "#FFFFFF",
    accentPreview: "#315EF6",
    icon: Sun,
  },
  {
    value: "system",
    title: "System Default",
    description: "Follows your OS light or dark preference.",
    bgPreview: "linear-gradient(135deg, #050B09 50%, #EAF1FF 50%)",
    cardPreview: "#00B8D9",
    accentPreview: "#315EF6",
    icon: Monitor,
  },
];

interface SettingsThemeCardsProps {
  selectedTheme: ThemePreference;
  isMounted: boolean;
  onSelectTheme: (next: ThemePreference) => void;
}

export function SettingsThemeCards({
  selectedTheme,
  isMounted,
  onSelectTheme,
}: SettingsThemeCardsProps) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Color Theme</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {THEME_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const isSelected = isMounted && selectedTheme === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectTheme(opt.value)}
              className={cn(
                "flex min-h-[44px] flex-col items-start gap-2.5 rounded-xl border p-4 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                isSelected
                  ? "border-accent-primary bg-accent-soft"
                  : "border-border-main bg-bg-secondary hover:border-accent-primary/45"
              )}
            >
              <div
                className="flex h-12 w-full items-end justify-between rounded-lg border border-black/10 p-2"
                style={{ background: opt.bgPreview }}
              >
                <span className="h-3.5 w-10 rounded" style={{ backgroundColor: opt.cardPreview }} />
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: opt.accentPreview }} />
              </div>
              <div className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-main">
                  <Icon className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                  {opt.title}
                </span>
                {isSelected && <Check className="h-4 w-4 text-accent-primary" aria-hidden="true" />}
              </div>
              <p className="text-xs leading-relaxed text-text-secondary">{opt.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
