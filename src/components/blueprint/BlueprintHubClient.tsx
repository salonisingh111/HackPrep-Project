"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookmarkCheck, Download, Layers, Plus } from "lucide-react";
import type { ImportableValidationSummary, SavedBlueprintRecord } from "@/lib/blueprint/types";
import { emitNotificationsUpdated } from "@/lib/notifications/client";
import { Button } from "@/components/ui/button";
import { ValidatorToast } from "@/components/project-validator/ValidatorToast";
import { cn } from "@/lib/utils";
import { BlueprintWaveBackdrop } from "./BlueprintWaveBackdrop";
import { SavedBlueprintsList } from "./SavedBlueprintsList";
import { ValidatorImportModal } from "./ValidatorImportModal";

interface BlueprintHubClientProps {
  initialBlueprints: SavedBlueprintRecord[];
  validations: ImportableValidationSummary[];
  missingTables?: string[];
  initialTab?: "new" | "saved";
}

export function BlueprintHubClient({
  initialBlueprints,
  validations,
  missingTables = [],
  initialTab = "saved",
}: BlueprintHubClientProps) {
  const router = useRouter();
  const [blueprints, setBlueprints] = React.useState(initialBlueprints);
  const [activeTab, setActiveTab] = React.useState<"new" | "saved">(initialTab);
  const [savingId, setSavingId] = React.useState<string | null>(null);
  const [toastMsg, setToastMsg] = React.useState<string | null>(null);
  const [isImportOpen, setIsImportOpen] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState<SavedBlueprintRecord | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 3000);
  };

  const handleSaveDraft = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch("/api/blueprint", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blueprintId: id, status: "saved", notifySave: true }),
      });
      const json = (await res.json()) as { data?: { blueprint?: SavedBlueprintRecord }; error: string | null };
      if (res.ok && json.data?.blueprint) {
        setBlueprints((prev) => prev.map((b) => (b.id === id ? json.data!.blueprint! : b)));
        emitNotificationsUpdated();
        showToast("Blueprint saved");
      } else {
        showToast(json.error ?? "Unable to save blueprint.");
      }
    } catch {
      showToast("Network error while saving blueprint.");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/blueprint?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setBlueprints((prev) => prev.filter((b) => b.id !== id));
      emitNotificationsUpdated();
      showToast("Blueprint deleted");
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
            <div className="inline-flex rounded-xl border border-border-main bg-bg-secondary p-1" role="tablist">
              {(["new", "saved"] as const).map((tabId) => (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tabId}
                  onClick={() => setActiveTab(tabId)}
                  className={cn(
                    "inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                    activeTab === tabId ? "bg-bg-card text-accent-primary shadow-xs" : "text-text-secondary hover:text-text-main"
                  )}
                >
                  {tabId === "saved" && <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                  {tabId === "new" ? "New blueprint" : `Saved blueprints (${blueprints.length})`}
                </button>
              ))}
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={() => setIsImportOpen(true)}>
              <Download className="h-4 w-4" aria-hidden="true" /> Import from Validator
            </Button>
            <Button asChild size="sm">
              <Link href="/project-builder/blueprint/new"><Plus className="h-4 w-4" aria-hidden="true" /> Create new blueprint</Link>
            </Button>
          </div>
        </header>

        {missingTables.length > 0 && (
          <div role="alert" className="rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-xs text-warning-text">
            <strong>Database setup required:</strong> Run <code className="font-mono font-semibold">supabase/FULL_SETUP_SQL_EDITOR.sql</code> (including migration 0012) in Supabase SQL Editor to persist blueprints and hand off tasks to Project Workspace.
          </div>
        )}

        {activeTab === "new" ? (
          <section className="mx-auto max-w-[680px] rounded-2xl border border-border-main bg-bg-card p-10 text-center shadow-[var(--shadow-card)]">
            <Layers className="mx-auto h-9 w-9 text-accent-primary" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-text-main">Start a Technical Blueprint</h2>
            <p className="mt-1 text-sm text-text-secondary">Import a validated idea so you do not have to type it again, or start a new blueprint manually.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button type="button" onClick={() => setIsImportOpen(true)}>Import from Project Validator</Button>
              <Button asChild variant="secondary"><Link href="/project-builder/blueprint/new">Create new blueprint</Link></Button>
            </div>
          </section>
        ) : (
          <SavedBlueprintsList
            blueprints={blueprints} savingId={savingId}
            onSaveDraft={(id) => void handleSaveDraft(id)} onRequestDelete={setConfirmDelete}
            onCreateNew={() => router.push("/project-builder/blueprint/new")} onOpenImport={() => setIsImportOpen(true)}
          />
        )}
      </div>
      <ValidatorImportModal isOpen={isImportOpen} validations={validations} onSelect={(id) => router.push(`/project-builder/blueprint/new?from=${encodeURIComponent(id)}`)} onClose={() => setIsImportOpen(false)} />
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
      <ValidatorToast message={toastMsg} />
    </div>
  );
}
