"use client";

import * as React from "react";
import { Check, Copy, Download, FileText } from "lucide-react";
import {
  buildValidationMarkdown,
  buildValidationShortSummary,
  openValidationPrintWindow,
} from "@/lib/project-validator/export";
import type { ProjectValidationReport, ProjectValidatorInput } from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";

interface ReportExportBarProps {
  input: ProjectValidatorInput;
  report: ProjectValidationReport;
  revision: number;
  onNotify: (msg: string) => void;
}

export function ReportExportBar({ input, report, revision, onNotify }: ReportExportBarProps) {
  const [copiedKey, setCopiedKey] = React.useState<"md" | "summary" | null>(null);

  const copyText = async (mode: "md" | "summary") => {
    const content =
      mode === "md"
        ? buildValidationMarkdown(input, report, revision)
        : buildValidationShortSummary(input, report);
    try {
      await navigator.clipboard.writeText(content);
      setCopiedKey(mode);
      onNotify(mode === "md" ? "Markdown copied to clipboard" : "Summary copied to clipboard");
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      onNotify("Unable to copy to clipboard.");
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() => {
          const downloaded = openValidationPrintWindow(input, report, revision);
          onNotify(downloaded ? "PDF report downloaded." : "Unable to download PDF report.");
        }}
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        Download PDF
      </Button>

      <Button type="button" variant="secondary" size="sm" onClick={() => void copyText("md")}>
        {copiedKey === "md" ? <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" /> : <FileText className="h-3.5 w-3.5" aria-hidden="true" />}
        Copy Markdown
      </Button>

      <Button type="button" variant="secondary" size="sm" onClick={() => void copyText("summary")}>
        {copiedKey === "summary" ? <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
        Copy Summary
      </Button>
    </div>
  );
}
