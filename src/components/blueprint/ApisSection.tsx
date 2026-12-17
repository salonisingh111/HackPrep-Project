"use client";

import type { BlueprintSectionStatus, BlueprintSections } from "@/lib/blueprint/types";
import { cn } from "@/lib/utils";
import { ApiVerificationCard } from "./ApiVerificationCard";
import { SectionHeaderBar } from "./SectionHeaderBar";

interface ApisSectionProps {
  apis: BlueprintSections["apis"];
  status: BlueprintSectionStatus;
  isOutdated: boolean;
  isRegenerating: boolean;
  isHighlighted: boolean;
  isReadOnly: boolean;
  onMarkReviewed: () => void;
  onUpdateApis: (next: BlueprintSections["apis"]) => void;
  onRegenerate: () => void;
}

export function ApisSection({
  apis,
  status,
  isOutdated,
  isRegenerating,
  isHighlighted,
  isReadOnly,
  onMarkReviewed,
  onUpdateApis,
  onRegenerate,
}: ApisSectionProps) {
  const hasAnyUnverified = apis.items.some((a) =>
    Object.values(a.verification).some((v) => v.status === "unverified")
  );

  return (
    <section
      id="bp-apis"
      aria-labelledby="bp-apis-h"
      className={cn(
        "space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]",
        isRegenerating && "opacity-60",
        isHighlighted && "hp-changed-flash"
      )}
    >
      <SectionHeaderBar
        num={4}
        title="APIs and integrations"
        headingId="bp-apis-h"
        tagText={apis.required ? "External APIs planned" : "MVP self-contained"}
        status={status}
        isOutdated={isOutdated}
        hasUnverified={hasAnyUnverified}
        isRegenerating={isRegenerating}
        isReadOnly={isReadOnly}
        onMarkReviewed={onMarkReviewed}
        onRegenerate={onRegenerate}
      />

      <div className={cn("grid gap-4", apis.items.length > 0 && "md:grid-cols-2")}>
        {!apis.required && (
          <div className="flex flex-col justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 text-xs">
            <div className="space-y-2">
              <p className="text-sm font-bold text-text-main">No external API is required for the MVP</p>
              <p className="leading-relaxed text-text-secondary">{apis.summary_note}</p>
            </div>
            <span className="mt-4 inline-flex w-fit rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              Core scope
            </span>
          </div>
        )}

        {apis.items.map((item) => (
          <ApiVerificationCard
            key={item.id}
            item={item}
            isReadOnly={isReadOnly}
            onSaveVerification={(updated) =>
              onUpdateApis({
                ...apis,
                items: apis.items.map((a) => (a.id === updated.id ? updated : a)),
              })
            }
          />
        ))}
      </div>
    </section>
  );
}
