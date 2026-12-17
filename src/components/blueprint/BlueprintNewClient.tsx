"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Pencil, RefreshCw, Sparkles } from "lucide-react";
import type { BlueprintProjectContext } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";
import { BlueprintGenerationOverlay } from "./BlueprintGenerationOverlay";
import { BlueprintNewFormFields } from "./BlueprintNewFormFields";
import { BlueprintProgressTracker } from "./BlueprintProgressTracker";
import { BlueprintWaveBackdrop } from "./BlueprintWaveBackdrop";

interface BlueprintNewClientProps {
  initialContext: BlueprintProjectContext;
  isImported: boolean;
}

export function BlueprintNewClient({ initialContext, isImported }: BlueprintNewClientProps) {
  const router = useRouter();
  const [context, setContext] = React.useState(initialContext);
  const [isEditingImported, setIsEditingImported] = React.useState(!isImported);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const canGenerate = Boolean(
    context.projectName.trim().length >= 2 &&
      context.domain.trim().length >= 2 &&
      context.problemStatement.trim().length >= 10 &&
      context.proposedSolution.trim().length >= 10
  );

  const handleGenerate = async () => {
    setErrorMsg(null);
    setIsGenerating(true);
    try {
      const res = await fetch("/api/blueprint/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectContext: context }),
      });
      const json = (await res.json()) as { data?: { blueprintId?: string }; error: string | null };
      if (!res.ok || json.error || !json.data?.blueprintId) {
        setErrorMsg(json.error ?? "We could not get a valid response. Your project details are kept.");
        setIsGenerating(false);
        return;
      }
      router.push(`/project-builder/blueprint/${encodeURIComponent(json.data.blueprintId)}`);
    } catch {
      setErrorMsg("Network error during generation. Your project details are kept — click Retry.");
      setIsGenerating(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-8rem)] pb-12">
      <BlueprintWaveBackdrop />
      <div className="relative z-10 mx-auto max-w-[920px] space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border-main pb-4">
          <div>
            <h1 className="text-2xl font-bold text-text-main">Create Technical Blueprint</h1>
            <p className="mt-1 text-xs text-text-secondary">
              {isImported ? "Pre-filled from your Project Validator report." : "Enter project constraints to generate a tailored blueprint."}
            </p>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/project-builder/blueprint"><ArrowLeft className="h-4 w-4" /> All Blueprints</Link>
          </Button>
        </header>

        <BlueprintProgressTracker activeStage={isGenerating ? "generate" : "context"} />

        {errorMsg && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-xs text-danger-text">
            <div>
              <p className="font-bold">Generation failed</p>
              <p>{errorMsg}</p>
            </div>
            <div className="flex gap-2">
              <Button type="button" size="sm" onClick={() => void handleGenerate()}><RefreshCw className="h-3.5 w-3.5" /> Retry</Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => setIsEditingImported(true)}>Edit context</Button>
            </div>
          </div>
        )}

        {isGenerating ? (
          <BlueprintGenerationOverlay />
        ) : isImported && !isEditingImported ? (
          <section className="space-y-5 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Project imported · Ready
              </span>
              {context.sourceValidationRevision && (
                <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                  Imported from Validator · Rev {context.sourceValidationRevision}
                </span>
              )}
            </div>

            <div>
              <h2 className="text-xl font-bold text-text-main">{context.projectName}</h2>
              <p className="mt-1 text-xs text-text-secondary">
                Brought in: description, {context.mainFeatures.length} features, {context.teamSize}, {context.developmentTime}, {context.preferredTechnologies.join(", ") || "flexible stack"}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button type="button" onClick={() => void handleGenerate()}>
                <Sparkles className="h-4 w-4" aria-hidden="true" /> Generate Blueprint
              </Button>
              <Button type="button" variant="secondary" onClick={() => setIsEditingImported(true)}>
                <Pencil className="h-4 w-4" aria-hidden="true" /> Edit context
              </Button>
            </div>
          </section>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); if (canGenerate) void handleGenerate(); }} className="space-y-6 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
            <BlueprintNewFormFields context={context} isDisabled={isGenerating} onChange={setContext} />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-main pt-4">
              <Button type="submit" disabled={!canGenerate || isGenerating}>
                <Sparkles className="h-4 w-4" aria-hidden="true" /> Generate Blueprint
              </Button>
              {!canGenerate && <p className="text-xs text-text-muted">Fill required fields (min 10 chars for problem &amp; solution).</p>}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
