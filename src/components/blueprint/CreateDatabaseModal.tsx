"use client";

import * as React from "react";
import { Check, Copy, Database, Download, X } from "lucide-react";
import { buildPostgresSqlFromTables } from "@/lib/blueprint/sql-export";
import type { DatabaseTable } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";

interface CreateDatabaseModalProps {
  isOpen: boolean;
  projectName: string;
  tables: DatabaseTable[];
  onClose: () => void;
}

export function CreateDatabaseModal({
  isOpen,
  projectName,
  tables,
  onClose,
}: CreateDatabaseModalProps) {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;
  const sql = buildPostgresSqlFromTables(tables, projectName);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([sql], { type: "text/sql;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "blueprint"}-schema.sql`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="create-db-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-border-main pb-3">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-accent-primary" aria-hidden="true" />
            <h3 id="create-db-title" className="text-base font-bold text-text-main">Export PostgreSQL Schema</h3>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs text-text-secondary">
          HackPrep never executes DDL against your own project database automatically. Download or copy this verified SQL schema to run in your PostgreSQL / Supabase SQL Editor.
        </p>

        <pre className="max-h-[45vh] overflow-auto rounded-xl border border-border-main bg-bg-secondary p-4 font-mono text-[11px] text-text-main">
          {sql}
        </pre>

        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => void handleCopy()}>
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />} Copy SQL
          </Button>
          <Button type="button" size="sm" onClick={handleDownload}>
            <Download className="h-3.5 w-3.5" /> Download .sql file
          </Button>
        </div>
      </div>
    </div>
  );
}
