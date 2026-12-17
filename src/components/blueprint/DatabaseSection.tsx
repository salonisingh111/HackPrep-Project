"use client";

import * as React from "react";
import { AlertTriangle, Copy, Database } from "lucide-react";
import { buildPostgresSqlFromTables } from "@/lib/blueprint/sql-export";
import type { BlueprintSectionStatus, BlueprintSections } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { CreateDatabaseModal } from "./CreateDatabaseModal";
import { DatabaseErSvg } from "./DatabaseErSvg";
import { SectionHeaderBar } from "./SectionHeaderBar";

interface DatabaseSectionProps {
  projectName: string;
  database: BlueprintSections["database"];
  status: BlueprintSectionStatus;
  isOutdated: boolean;
  isRegenerating: boolean;
  isHighlighted: boolean;
  isReadOnly: boolean;
  onMarkReviewed: () => void;
  onUpdateDatabase: (next: BlueprintSections["database"]) => void;
  onRegenerate: () => void;
  onNotify: (msg: string) => void;
}

export function DatabaseSection({
  projectName,
  database,
  status,
  isOutdated,
  isRegenerating,
  isHighlighted,
  isReadOnly,
  onMarkReviewed,
  onUpdateDatabase,
  onRegenerate,
  onNotify,
}: DatabaseSectionProps) {
  const [viewMode, setViewMode] = React.useState<"diagram" | "list">("diagram");
  const [isEditing, setIsEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(database);
  const [isSqlModalOpen, setIsSqlModalOpen] = React.useState(false);

  React.useEffect(() => {
    setDraft(database);
  }, [database]);

  const copySql = async () => {
    await navigator.clipboard.writeText(buildPostgresSqlFromTables(database.tables, projectName));
    onNotify("SQL schema copied to clipboard");
  };

  return (
    <section
      id="bp-database"
      aria-labelledby="bp-db-h"
      className={cn(
        "space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]",
        isRegenerating && "opacity-60",
        isHighlighted && "hp-changed-flash"
      )}
    >
      <SectionHeaderBar
        num={3}
        title="Database design"
        headingId="bp-db-h"
        tagText="Planning only"
        status={status}
        isOutdated={isOutdated}
        isEditing={isEditing}
        isRegenerating={isRegenerating}
        isReadOnly={isReadOnly}
        onMarkReviewed={onMarkReviewed}
        onToggleEdit={() => setIsEditing((p) => !p)}
        onRegenerate={onRegenerate}
      />

      <div className="flex justify-end">
        <div className="inline-flex rounded-lg border border-border-main bg-bg-secondary p-0.5 text-xs">
          <button type="button" onClick={() => setViewMode("diagram")} className={cn("rounded-md px-2.5 py-1 font-medium", viewMode === "diagram" ? "bg-bg-card text-accent-primary" : "text-text-secondary")}>ER Diagram</button>
          <button type="button" onClick={() => setViewMode("list")} className={cn("rounded-md px-2.5 py-1 font-medium", viewMode === "list" ? "bg-bg-card text-accent-primary" : "text-text-secondary")}>Tables list</button>
        </div>
      </div>

      {viewMode === "diagram" ? (
        <DatabaseErSvg tables={database.tables} relationships={database.relationships} />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 text-xs">
          {database.tables.map((t) => (
            <div key={t.name} className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5">
              <p className="font-bold text-accent-primary">{t.name}</p>
              <p className="text-text-secondary">{t.purpose}</p>
              <ul className="mt-2 space-y-0.5 font-mono text-[11px] text-text-main">
                {t.fields.map((f) => <li key={f.name}>{f.name}: {f.type} {f.key ? `[${f.key}]` : ""}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )}

      {isEditing ? (
        <div className="space-y-3 rounded-xl border border-border-main bg-bg-secondary/60 p-4 text-xs">
          {draft.tables.map((t, tIdx) => (
            <div key={t.name} className="space-y-1.5">
              <Input aria-label={`${t.name} purpose`} value={t.purpose} onChange={(e) => setDraft({ ...draft, tables: draft.tables.map((x, i) => (i === tIdx ? { ...x, purpose: e.target.value } : x)) })} />
            </div>
          ))}
          <div className="flex gap-2">
            <Button type="button" size="sm" onClick={() => { onUpdateDatabase(draft); setIsEditing(false); }}>Apply</Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => { setDraft(database); setIsEditing(false); }}>Cancel</Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          {database.tables.map((t) => (
            <p key={t.name} className="text-text-secondary"><strong className="text-text-main">{t.name}:</strong> {t.purpose}</p>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 rounded-xl border border-warning-border bg-warning-bg px-3.5 py-2.5 text-xs text-warning-text">
        <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
        Planning only: no database is created until you choose &ldquo;Create database&rdquo; and export the SQL.
      </div>

      <div className="flex flex-wrap gap-2.5">
        <Button type="button" variant="secondary" size="sm" onClick={() => setIsSqlModalOpen(true)}>
          <Database className="h-3.5 w-3.5" aria-hidden="true" /> Create database (explicit action)
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={() => void copySql()}>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy SQL schema
        </Button>
      </div>

      <CreateDatabaseModal isOpen={isSqlModalOpen} projectName={projectName} tables={database.tables} onClose={() => setIsSqlModalOpen(false)} />
    </section>
  );
}
