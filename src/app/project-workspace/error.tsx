"use client";

import * as React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProjectWorkspaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Project Workspace route error:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-[1280px] space-y-6 p-6">
      <header className="border-b border-border-main pb-5">
        <h1 className="text-2xl font-bold text-text-main sm:text-3xl">Project Workspace</h1>
        <p className="mt-1 text-sm text-text-secondary">Turn your plan into a working project, and submit it on time.</p>
      </header>
      <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-main bg-bg-card p-6 text-xs">
        <span className="inline-flex items-center gap-2 text-text-main">
          <AlertTriangle className="h-4 w-4 text-warning-text" aria-hidden="true" />
          Unable to load Project Workspace right now.
        </span>
        <Button type="button" size="sm" onClick={reset}>
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry
        </Button>
      </div>
    </div>
  );
}
