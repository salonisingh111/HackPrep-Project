"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SwitchProps {
  id: string;
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  disabled?: boolean;
  ariaLabel?: string;
}

export function Switch({
  id,
  checked,
  onCheckedChange,
  disabled = false,
  ariaLabel,
}: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "group inline-flex min-h-[44px] min-w-[52px] shrink-0 items-center justify-center rounded-lg px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring disabled:cursor-not-allowed disabled:opacity-50"
      )}
    >
      <span
        className={cn(
          "relative inline-flex h-6 w-11 items-center rounded-full border transition-colors duration-150",
          checked
            ? "border-accent-primary bg-accent-primary"
            : "border-border-main bg-bg-secondary group-hover:border-accent-primary/45"
        )}
      >
        <span
          className={cn(
            "inline-block h-4 w-4 transform rounded-full transition-transform duration-150",
            checked
              ? "translate-x-6 bg-accent-primary-fg"
              : "translate-x-1 bg-text-secondary"
          )}
        />
      </span>
    </button>
  );
}
