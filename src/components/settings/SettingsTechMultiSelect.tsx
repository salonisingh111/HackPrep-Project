"use client";

import * as React from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface SettingsTechMultiSelectProps {
  id: string;
  label: string;
  description: string;
  options: readonly string[];
  selected: string[];
  placeholder: string;
  disabled?: boolean;
  onChange: (next: string[]) => void;
}

export function SettingsTechMultiSelect({
  id,
  label,
  description,
  options,
  selected,
  placeholder,
  disabled = false,
  onChange,
}: SettingsTechMultiSelectProps) {
  const [query, setQuery] = React.useState("");
  const [customValue, setCustomValue] = React.useState("");

  const mergedOptions = React.useMemo(
    () => Array.from(new Set([...options, ...selected])),
    [options, selected]
  );

  const visibleOptions = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return mergedOptions;
    return mergedOptions.filter((item) => item.toLowerCase().includes(q));
  }, [mergedOptions, query]);

  const toggleItem = (item: string) => {
    onChange(
      selected.includes(item)
        ? selected.filter((v) => v !== item)
        : [...selected, item]
    );
  };

  const addCustom = () => {
    const cleaned = customValue.trim();
    if (!cleaned) return;
    if (!selected.includes(cleaned)) {
      onChange([...selected, cleaned]);
    }
    setCustomValue("");
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <Label htmlFor={`${id}-search`}>{label}</Label>
          <p className="text-xs text-text-secondary">{description}</p>
        </div>
        <span className="text-xs font-medium text-accent-primary">
          {selected.length} selected
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <Input
            id={`${id}-search`}
            type="search"
            value={query}
            disabled={disabled}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Filter ${label.toLowerCase()}...`}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Input
            id={`${id}-custom`}
            type="text"
            value={customValue}
            disabled={disabled}
            onChange={(e) => setCustomValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustom();
              }
            }}
            placeholder={placeholder}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled || !customValue.trim()}
            onClick={addCustom}
            aria-label={`Add custom ${label}`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {visibleOptions.map((item) => {
          const isPicked = selected.includes(item);
          return (
            <button
              key={item}
              type="button"
              disabled={disabled}
              aria-pressed={isPicked}
              onClick={() => toggleItem(item)}
              className={cn(
                "min-h-[38px] rounded-full border px-3.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                isPicked
                  ? "border-accent-primary bg-accent-soft text-accent-primary"
                  : "border-border-main bg-bg-secondary text-text-secondary hover:border-accent-primary/45 hover:text-text-main"
              )}
            >
              {item}
            </button>
          );
        })}
        {visibleOptions.length === 0 && (
          <p className="text-xs text-text-muted">No matching options. Use the add input above.</p>
        )}
      </div>
    </div>
  );
}
