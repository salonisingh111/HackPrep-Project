"use client";

import * as React from "react";
import { Bell, Eye, Palette, Shield, Sparkles, type LucideIcon } from "lucide-react";
import type { SettingsCategory } from "@/lib/settings/types";
import { cn } from "@/lib/utils";

export const SETTINGS_CATEGORIES: readonly {
  id: SettingsCategory;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    id: "appearance",
    label: "Appearance & Display",
    description: "Theme, density & display",
    icon: Palette,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "In-app alerts & reminders",
    icon: Bell,
  },
  {
    id: "privacy",
    label: "Privacy & Visibility",
    description: "Discovery & profile scope",
    icon: Eye,
  },
  {
    id: "account",
    label: "Account & Security",
    description: "Email, password & removal",
    icon: Shield,
  },
  {
    id: "ai",
    label: "AI & Project Preferences",
    description: "Builder defaults & stack",
    icon: Sparkles,
  },
];

interface SettingsNavProps {
  activeCategory: SettingsCategory;
  onSelectCategory: (category: SettingsCategory) => void;
}

export function SettingsNav({ activeCategory, onSelectCategory }: SettingsNavProps) {
  return (
    <nav aria-label="Settings categories" className="lg:sticky lg:top-24">
      <div
        role="tablist"
        aria-orientation="vertical"
        className="flex gap-1.5 overflow-x-auto rounded-2xl border border-border-main bg-bg-card p-2 lg:flex-col lg:gap-1 lg:overflow-visible lg:p-2.5"
      >
        {SETTINGS_CATEGORIES.map((item) => {
          const Icon = item.icon;
          const isSelected = activeCategory === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectCategory(item.id)}
              className={cn(
                "group relative flex min-h-[44px] shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring lg:w-full",
                isSelected
                  ? "bg-accent-soft text-accent-primary"
                  : "text-text-secondary hover:bg-bg-elevated hover:text-text-main"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "hidden h-5 w-1 rounded-full transition-all duration-150 lg:block",
                  isSelected ? "bg-accent-primary opacity-100" : "bg-transparent opacity-0"
                )}
              />
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors duration-150",
                  isSelected
                    ? "text-accent-primary"
                    : "text-text-muted group-hover:text-text-main"
                )}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap text-sm font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
