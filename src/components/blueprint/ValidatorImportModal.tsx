"use client";

import * as React from "react";
import Link from "next/link";
import { Search, ShieldCheck, X } from "lucide-react";
import { formatUtcDateLabel } from "@/lib/blueprint/normalize";
import type { ImportableValidationSummary } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ValidatorImportModalProps {
  isOpen: boolean;
  validations: ImportableValidationSummary[];
  onSelect: (validationId: string) => void;
  onClose: () => void;
}

export function ValidatorImportModal({
  isOpen,
  validations,
  onSelect,
  onClose,
}: ValidatorImportModalProps) {
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const list = q
    ? validations.filter((v) => v.projectName.toLowerCase().includes(q) || v.domain.toLowerCase().includes(q))
    : validations;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-validator-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-border-main pb-4">
          <div>
            <h2 id="import-validator-heading" className="text-lg font-bold text-text-main">
              Import from Project Validator
            </h2>
            <p className="mt-1 text-xs text-text-secondary">
              Select a validated project to pre-fill all constraints, features, and risks automatically.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="relative my-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search validated projects..." className="pl-9" />
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
          {list.length > 0 ? (
            list.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className="flex min-h-[44px] w-full flex-col gap-1.5 rounded-xl border border-border-main bg-bg-secondary/60 p-4 text-left transition-colors duration-150 hover:border-accent-primary/50 hover:bg-bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-text-main">{item.projectName}</span>
                  <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-primary">
                    Rev {item.revision} · {item.verdictLabel}
                  </span>
                </div>
                <p className="text-xs text-text-muted">
                  {item.domain} · {item.teamSize} · {item.developmentTime} · Updated {formatUtcDateLabel(item.updatedAt)}
                </p>
              </button>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-border-main bg-bg-secondary/40 p-8 text-center text-xs text-text-secondary">
              <ShieldCheck className="mx-auto mb-2 h-7 w-7 text-accent-primary" aria-hidden="true" />
              <p className="font-semibold text-text-main">No validated projects available</p>
              <p className="mt-1">Run Project Validator first or create a blueprint manually.</p>
              <Button asChild size="sm" variant="secondary" className="mt-3">
                <Link href="/project-builder/validator">Open Project Validator</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
