"use client";

import * as React from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type ThemePreference } from "@/components/theme/ThemeProvider";
import { cn } from "@/lib/utils";

const THEME_CARDS: readonly {
  value: ThemePreference;
  title: string;
  description: string;
  swatchBg: string;
  swatchCard: string;
  swatchAccent: string;
  icon: typeof Moon;
}[] = [
  {
    value: "dark",
    title: "Dark Theme",
    description: "Deep emerald-black workspace tuned for low-light coding sessions.",
    swatchBg: "#050B09",
    swatchCard: "#101B16",
    swatchAccent: "#62E6AE",
    icon: Moon,
  },
  {
    value: "day",
    title: "Day Theme",
    description: "Soft off-white surfaces with forest-green accents for daylight clarity.",
    swatchBg: "#F4F7F4",
    swatchCard: "#FFFFFF",
    swatchAccent: "#176B4D",
    icon: Sun,
  },
  {
    value: "system",
    title: "System Default",
    description: "Automatically matches your operating system appearance preference.",
    swatchBg: "linear-gradient(135deg, #050B09 50%, #F4F7F4 50%)",
    swatchCard: "#176B4D",
    swatchAccent: "#62E6AE",
    icon: Monitor,
  },
];

export function SettingsThemeSection() {
  const { theme, resolvedTheme, isMounted, setTheme } = useTheme();

  return (
    <section className="hp-fade-up space-y-5 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-text-main">Workspace Theme</h2>
          <p className="text-xs text-text-secondary">
            Changes apply immediately across every module without reloading.
          </p>
        </div>
        {isMounted && (
          <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-primary">
            Active: {resolvedTheme === "day" ? "Day Theme" : "Dark Theme"}
          </span>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {THEME_CARDS.map((card) => {
          const Icon = card.icon;
          const isSelected = isMounted && theme === card.value;
          return (
            <button
              key={card.value}
              type="button"
              onClick={() => setTheme(card.value)}
              aria-pressed={isSelected}
              className={cn(
                "flex flex-col items-start gap-3 rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                isSelected
                  ? "border-accent-primary bg-accent-soft"
                  : "border-border-main bg-bg-secondary hover:border-accent-primary/45"
              )}
            >
              <div
                className="flex h-16 w-full items-end justify-between rounded-lg border border-black/10 p-2.5"
                style={{ background: card.swatchBg }}
              >
                <span className="h-4 w-12 rounded" style={{ backgroundColor: card.swatchCard }} />
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: card.swatchAccent }} />
              </div>
              <div className="flex w-full items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-main">
                  <Icon className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                  {card.title}
                </span>
                {isSelected && <Check className="h-4 w-4 text-accent-primary" aria-hidden="true" />}
              </div>
              <p className="text-xs leading-relaxed text-text-secondary">{card.description}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
