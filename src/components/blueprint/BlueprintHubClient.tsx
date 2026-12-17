"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Download, Layers, Plus, Search, Trash2 } from "lucide-react";
import type { ImportableValidationSummary, SavedBlueprintRecord } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BlueprintWaveBackdrop } from "./BlueprintWaveBackdrop";
import { ValidatorImportModal } from "./ValidatorImportModal";

interface BlueprintHubClientProps {
  initialBlueprints: SavedBlueprintRecord[];
  validations: ImportableValidationSummary[];
  missingTables?: string[];
}

export function BlueprintHubClient({
  initialBlueprints,
  validations,
  missingTables = [],
}: BlueprintHubClientProps) {
  const router = useRouter();
  const [blueprints, setBlueprints] = React.useState(initialBlueprints);
  const [query, setQuery] = React.useState("");
  const [isImportOpen, setIsImportOpen] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState<SavedBlueprintRecord | null>(null);

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? blueprints.filter((b) =>
          b.projectContext.projectName.toLowerCase().includes(q) ||
          b.projectContext.domain.toLowerCase().includes(q)
        )
      : blueprints;
  }, [blueprints, query]);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/blueprint?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setBlueprints((prev) => prev.filter((b) => b.id !== id));
    }
    setConfirmDelete(null);
  };

  return (
    <div className="relative min-h-[calc(100vh-8rem)] pb-12">
      <BlueprintWaveBackdrop />
      <div className="relative z-10 mx-auto max-w-[1160px] space-y-6">
        <header className="hp-report-enter flex flex-wrap items-end justify-between gap-4 border-b border-border-main pb-5">
          <div>
            <h1 className="text-2xl font-bold text-text-main sm:text-3xl">Technical Blueprint</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Turn a validated idea into an architecture, schema, and delivery plan ready for Workspace.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button type="button" variant="secondary" size="sm" onClick={() => setIsImportOpen(true)}>
              <Download className="h-4 w-4" aria-hidden="true" /> Import from Project Validator
            </Button>
            <Button asChild size="sm">
              <Link href="/project-builder/blueprint/new">
                <Plus className="h-4 w-4" aria-hidden="true" /> Create new blueprint
              </Link>
            </Button>
          </div>
        </header>

        {missingTables.length > 0 && (
          <div role="alert" className="rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-xs text-warning-text">
            <strong>Database setup required:</strong> Run <code className="font-mono font-semibold">supabase/FULL_SETUP_SQL_EDITOR.sql</code> (including migration 0012) in Supabase SQL Editor to persist blueprints and hand off tasks to Project Workspace.
          </div>
        )}

        {blueprints.length === 0 ? (
          <section className="mx-auto max-w-[680px] rounded-2xl border border-border-main bg-bg-card p-10 text-center shadow-[var(--shadow-card)]">
            <Layers className="mx-auto h-9 w-9 text-accent-primary" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-text-main">No project imported</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Import a validated idea so you do not have to type it again, or start a new blueprint manually.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button type="button" onClick={() => setIsImportOpen(true)}>Import from Project Validator</Button>
              <Button asChild variant="secondary"><Link href="/project-builder/blueprint/new">Create new blueprint</Link></Button>
            </div>
          </section>
        ) : (
          <section className="space-y-4">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search saved blueprints..." className="pl-9" />
            </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          {visible.map((bp) => (
            <article key={bp.id} className="flex flex-col justify-between gap-3 rounded-2xl border border-border-main bg-bg-card p-5 shadow-[var(--shadow-card)]">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-text-main">{bp.projectContext.projectName}</h2>
                  <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-2 py-0.5 text-[10px] font-semibold capitalize text-accent-primary">{bp.status} · Rev {bp.revision}</span>
                </div>
                <p className="line-clamp-2 text-xs text-text-secondary">{bp.sections.summary.mvp_scope}</p>
                <p className="text-[11px] text-text-muted">{bp.projectContext.domain} · {bp.projectContext.teamSize} · {bp.projectContext.developmentTime}</p>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-border-main pt-3">
                <div className="flex items-center gap-2">
                  <Button asChild size="sm"><Link href={`/project-builder/blueprint/${bp.id}`}>Open <ArrowRight className="h-3.5 w-3.5" /></Link></Button>
                  {bp.linkedProjectId && <Button asChild size="sm" variant="secondary"><Link href={`/project-workspace?projectId=${encodeURIComponent(bp.linkedProjectId)}`}>Workspace</Link></Button>}
                </div>
                <button type="button" aria-label={`Delete ${bp.projectContext.projectName}`} onClick={() => setConfirmDelete(bp)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-main bg-bg-secondary text-text-secondary hover:border-danger-border hover:text-danger-text"><Trash2 className="h-4 w-4" /></button>
              </div>
            </article>
          ))}
        </div>
          </section>
        )}
      </div>

      <ValidatorImportModal
        isOpen={isImportOpen}
        validations={validations}
        onSelect={(id) => router.push(`/project-builder/blueprint/new?from=${encodeURIComponent(id)}`)}
        onClose={() => setIsImportOpen(false)}
      />

      {confirmDelete && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
            <h3 className="text-base font-bold text-text-main">Delete blueprint?</h3>
            <p className="text-xs text-text-secondary">Removes &ldquo;{confirmDelete.projectContext.projectName}&rdquo; and revisions. Existing Workspace tasks stay untouched.</p>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setConfirmDelete(null)}>Cancel</Button>
              <Button type="button" size="sm" className="bg-rose-600 text-white hover:bg-rose-700" onClick={() => void handleDelete(confirmDelete.id)}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
