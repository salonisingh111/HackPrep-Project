"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { DISCOVERY_DOMAINS } from "@/lib/idea-discovery/types";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ValidatorDomainSelectorProps {
  domain: string;
  error?: string;
  showError: boolean;
  isDisabled: boolean;
  onChangeDomain: (val: string) => void;
}

export function ValidatorDomainSelector({
  domain,
  error,
  showError,
  isDisabled,
  onChangeDomain,
}: ValidatorDomainSelectorProps) {
  const isPreset = (DISCOVERY_DOMAINS as readonly string[]).includes(domain) && domain !== "Other";
  const [isCustomSelected, setIsCustomSelected] = React.useState(Boolean(domain) && !isPreset);

  React.useEffect(() => {
    if (domain && !(DISCOVERY_DOMAINS as readonly string[]).includes(domain)) {
      setIsCustomSelected(true);
    }
  }, [domain]);

  const activeChip = isCustomSelected ? "Other" : domain;

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold text-text-main">
        Project domain <span aria-hidden="true" className="text-accent-primary">*</span>
      </span>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Project domain">
        {DISCOVERY_DOMAINS.map((item) => {
          const isSelected = activeChip === item;
          return (
            <button
              key={item}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isDisabled}
              onClick={() => {
                if (item === "Other") {
                  setIsCustomSelected(true);
                  if (isPreset) onChangeDomain("");
                } else {
                  setIsCustomSelected(false);
                  onChangeDomain(item);
                }
              }}
              className={cn(
                "inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                isSelected
                  ? "border-accent-primary bg-accent-soft text-accent-primary"
                  : "border-border-main bg-bg-secondary text-text-secondary hover:text-text-main"
              )}
            >
              {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              {item}
            </button>
          );
        })}
      </div>
      {isCustomSelected && (
        <Input
          id="val-custom-domain"
          aria-label="Custom domain"
          placeholder="Enter custom domain (e.g. LegalTech)"
          maxLength={80}
          value={domain}
          onChange={(e) => onChangeDomain(e.target.value)}
          disabled={isDisabled}
        />
      )}
      {showError && error && <p className="text-xs text-danger-text">{error}</p>}
    </div>
  );
}
