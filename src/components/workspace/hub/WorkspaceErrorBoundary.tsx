"use client";

import * as React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
}

export class WorkspaceErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    if (typeof console !== "undefined") {
      console.error("Project Workspace render error:", error);
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="mx-auto max-w-[1280px] space-y-6 pb-10">
        <header className="border-b border-border-main pb-5">
          <h1 className="text-2xl font-bold text-text-main sm:text-3xl">Project Workspace</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Turn your plan into a working project, and submit it on time.
          </p>
        </header>
        <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-main bg-bg-card p-6 text-xs shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-warning-text" aria-hidden="true" />
            <div>
              <p className="font-semibold text-text-main">Unable to display Project Workspace cleanly.</p>
              <p className="text-text-secondary">Try reloading this section.</p>
            </div>
          </div>
          <Button type="button" size="sm" onClick={() => this.setState({ hasError: false })}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry
          </Button>
        </div>
      </div>
    );
  }
}
