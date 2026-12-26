"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TechnicalBlueprintError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Technical Blueprint route error:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-[1160px] space-y-6 p-6">
      <header className="border-b border-border-main pb-5">
        <h1 className="text-2xl font-bold text-text-main sm:text-3xl">Technical Blueprint</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Turn a validated idea into an architecture, schema, and delivery plan ready for Workspace.
        </p>
      </header>
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-danger-border bg-bg-card p-6 text-xs shadow-[var(--shadow-card)]"
      >
        <div className="space-y-1">
          <p className="inline-flex items-center gap-2 font-semibold text-text-main">
            <AlertTriangle className="h-4 w-4 text-danger-text" aria-hidden="true" />
            Unable to open Technical Blueprint right now.
          </p>
          <p className="text-text-secondary">
            {error?.message || "A project data or network issue interrupted loading."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" onClick={reset}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry
          </Button>
          <Button asChild type="button" size="sm" variant="secondary">
            <Link href="/project-builder/blueprint">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> All Blueprints
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
