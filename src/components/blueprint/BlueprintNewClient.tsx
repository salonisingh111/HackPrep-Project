"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, RefreshCw, Sparkles } from "lucide-react";
import type { BlueprintProjectContext } from "@/lib/blueprint/types";
import { BLUEPRINT_HANDOFF_STORAGE_KEY } from "@/lib/project-validator/mappers";
import type { ProjectValidatorInput } from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";
import { BlueprintGenerationOverlay } from "./BlueprintGenerationOverlay";
import { BlueprintImportedCard } from "./BlueprintImportedCard";
import { BlueprintNewFormFields } from "./BlueprintNewFormFields";
import { BlueprintProgressTracker } from "./BlueprintProgressTracker";
import { BlueprintWaveBackdrop } from "./BlueprintWaveBackdrop";

interface BlueprintNewClientProps {
  initialContext: BlueprintProjectContext;
  isImported: boolean;
  fromValidationId?: string | null;
  importError?: string | null;
}

export function BlueprintNewClient({
  initialContext, isImported: initialIsImported, fromValidationId = null, importError = null,
}: BlueprintNewClientProps) {
  const router = useRouter();
  const [context, setContext] = React.useState(initialContext);
  const [isImported, setIsImported] = React.useState(initialIsImported);
  const [isHydratingFallback, setIsHydratingFallback] = React.useState(!initialIsImported);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(importError);

  React.useEffect(() => {
    if (initialIsImported) { setIsHydratingFallback(false); return; }
    try {
      const raw = sessionStorage.getItem(BLUEPRINT_HANDOFF_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          validationId?: string | null; input?: ProjectValidatorInput; revision?: number | null;
          mvpScope?: string; feasibilityNotes?: string[]; risks?: string[];
        };
        if (parsed.input?.projectName) {
          setContext((prev) => ({
            ...prev,
            projectId: parsed.input?.projectId ?? null,
            sourceValidationId: parsed.validationId ?? fromValidationId,
            sourceValidationRevision: parsed.revision ?? null,
            sourceIdeaId: parsed.input?.sourceIdeaId ?? null,
            projectName: parsed.input?.projectName ?? "",
            domain: parsed.input?.domain ?? "",
            problemStatement: parsed.input?.problemStatement ?? "",
            proposedSolution: parsed.input?.proposedSolution ?? "",
            targetUsers: parsed.input?.targetUsers ?? "",
            developmentTime: parsed.input?.developmentTime ?? "2 Weeks",
            teamSize: parsed.input?.teamSize ?? "2 Members",
            preferredTechnologies: parsed.input?.techStack ?? [],
            teamSkills: parsed.input?.teamSkills ?? [],
            mvpScope: parsed.mvpScope || parsed.input?.proposedSolution || "",
            feasibilityNotes: parsed.feasibilityNotes ?? [],
            risks: parsed.risks ?? [],
          }));
          setIsImported(true);
        }
      }
    } catch { /* ignore storage errors */ } finally { setIsHydratingFallback(false); }
  }, [initialIsImported, fromValidationId]);

  const canGenerate = Boolean(
    context.projectName.trim().length >= 2 && context.domain.trim().length >= 2 &&
      context.problemStatement.trim().length >= 10 && context.proposedSolution.trim().length >= 10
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
      sessionStorage.removeItem(BLUEPRINT_HANDOFF_STORAGE_KEY);
      router.push(`/project-builder/blueprint/${encodeURIComponent(json.data.blueprintId)}`);
    } catch {
      setErrorMsg("Network error during generation. Your project details are kept — click Retry.");
      setIsGenerating(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-8rem)] pb-12">
      <BlueprintWaveBackdrop />
      <div className="hp-page-rise relative z-10 mx-auto max-w-[920px] space-y-6">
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
            <div><p className="font-bold">Unable to continue</p><p>{errorMsg}</p></div>
            {importError && !isImported ? (
              <Button type="button" size="sm" onClick={() => router.refresh()}><RefreshCw className="h-3.5 w-3.5" /> Retry import</Button>
            ) : (
              <Button type="button" size="sm" onClick={() => void handleGenerate()}><RefreshCw className="h-3.5 w-3.5" /> Retry</Button>
            )}
          </div>
        )}
        {isHydratingFallback ? (
          <div className="space-y-4 rounded-2xl border border-border-main bg-bg-card p-6">
            <div className="h-6 w-48 animate-pulse rounded-lg bg-bg-secondary" />
            <div className="h-20 w-full animate-pulse rounded-xl bg-bg-secondary" />
          </div>
        ) : isGenerating ? (
          <BlueprintGenerationOverlay />
        ) : (
          <div className="space-y-5">
            {isImported && (
              <BlueprintImportedCard context={context} isGenerating={isGenerating} onGenerate={() => void handleGenerate()} />
            )}
            <form onSubmit={(e) => { e.preventDefault(); if (canGenerate) void handleGenerate(); }} className="space-y-6 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
              <BlueprintNewFormFields context={context} isDisabled={isGenerating} onChange={setContext} />
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-main pt-4">
                <Button type="submit" disabled={!canGenerate || isGenerating}><Sparkles className="h-4 w-4" aria-hidden="true" /> Generate Blueprint</Button>
                {!canGenerate && <p className="text-xs text-text-muted">Fill required fields (min 10 chars for problem &amp; solution).</p>}
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
