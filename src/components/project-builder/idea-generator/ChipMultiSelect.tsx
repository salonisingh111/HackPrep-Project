"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface ChipMultiSelectProps {
  id: string;
  label: string;
  helperText: string;
  isRequired?: boolean;
  presets: readonly string[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
  placeholder: string;
  isDisabled?: boolean;
}

export function ChipMultiSelect({
  id,
  label,
  helperText,
  isRequired = false,
  presets,
  selectedValues,
  onChange,
  placeholder,
  isDisabled = false,
}: ChipMultiSelectProps) {
  const [customValue, setCustomValue] = React.useState("");
  const customOnly = selectedValues.filter((item) => !presets.includes(item));

  const toggleItem = (value: string) => {
    if (isDisabled) return;
    if (selectedValues.includes(value)) {
      onChange(selectedValues.filter((item) => item !== value));
    } else {
      onChange([...selectedValues, value]);
    }
  };

  const handleAddCustom = () => {
    const trimmed = customValue.trim();
    if (!trimmed || isDisabled) return;
    if (!selectedValues.includes(trimmed)) {
      onChange([...selectedValues, trimmed]);
    }
    setCustomValue("");
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={`${id}-custom`} className="text-base font-semibold text-[#F4F5F2]">
          {label}{" "}
          <span
            className={cn(
              "ml-2 rounded-full px-2.5 py-0.5 text-xs font-medium",
              isRequired
                ? "bg-[#62E6AE]/15 text-[#62E6AE]"
                : "bg-[#050B09] text-[#A5B0AA]"
            )}
          >
            {isRequired ? "Required" : "Optional"}
          </span>
        </label>
        <span className="text-sm text-[#A5B0AA]">{selectedValues.length} selected</span>
      </div>

      <p className="text-sm text-[#A5B0AA]">{helperText}</p>

      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => {
          const isSelected = selectedValues.includes(preset);
          return (
            <button
              key={preset}
              type="button"
              disabled={isDisabled}
              aria-pressed={isSelected}
              onClick={() => toggleItem(preset)}
              className={cn(
                "inline-flex min-h-[44px] items-center rounded-lg border px-4 py-2 text-sm font-medium transition-all duration-150",
                isSelected
                  ? "border-[#62E6AE] bg-[#62E6AE]/18 text-[#9BEBC7]"
                  : "border-[#9BEBC7]/15 bg-[#050B09]/75 text-[#A5B0AA] hover:border-[#9BEBC7]/35 hover:text-[#F4F5F2]"
              )}
            >
              {preset}
            </button>
          );
        })}

        {customOnly.map((item) => (
          <button
            key={item}
            type="button"
            disabled={isDisabled}
            onClick={() => toggleItem(item)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#62E6AE] bg-[#62E6AE]/18 px-3.5 py-2 text-sm font-medium text-[#9BEBC7] transition-colors duration-150 hover:bg-[#62E6AE]/25"
          >
            <span>{item}</span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          id={`${id}-custom`}
          type="text"
          value={customValue}
          onChange={(e) => setCustomValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddCustom();
            }
          }}
          placeholder={placeholder}
          disabled={isDisabled}
        />
        <Button
          type="button"
          variant="secondary"
          onClick={handleAddCustom}
          disabled={isDisabled || !customValue.trim()}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add
        </Button>
      </div>
    </div>
  );
}
