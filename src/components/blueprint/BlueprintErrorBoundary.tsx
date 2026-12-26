"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BlueprintErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
}

interface BlueprintErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class BlueprintErrorBoundary extends React.Component<
  BlueprintErrorBoundaryProps,
  BlueprintErrorBoundaryState
> {
  constructor(props: BlueprintErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: Error): BlueprintErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected error occurred while rendering this blueprint.",
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <section
          role="alert"
          className="mx-auto max-w-[680px] space-y-4 rounded-2xl border border-danger-border bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-8"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger-text" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-base font-bold text-text-main">
                {this.props.fallbackTitle ?? "Unable to render Technical Blueprint"}
              </h2>
              <p className="text-xs leading-relaxed text-text-secondary">
                {this.state.errorMessage}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button
              type="button"
              size="sm"
              onClick={() => this.setState({ hasError: false, errorMessage: "" })}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry
            </Button>
            <Button asChild type="button" size="sm" variant="secondary">
              <Link href="/project-builder/blueprint">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Return to Blueprints
              </Link>
            </Button>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
