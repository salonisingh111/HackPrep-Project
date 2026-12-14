"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, FileSearch, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ValidatorRecordErrorState({
  errorType,
  message,
}: {
  errorType: "not_found" | "invalid_report" | "db_error";
  message: string;
}) {
  const router = useRouter();
  const isNotFound = errorType === "not_found";

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-border-main bg-bg-card p-8 text-center shadow-[var(--shadow-card)]">
      {isNotFound ? (
        <FileSearch className="mx-auto mb-3 h-8 w-8 text-accent-primary" aria-hidden="true" />
      ) : (
        <AlertTriangle className="mx-auto mb-3 h-8 w-8 text-warning-text" aria-hidden="true" />
      )}

      <h1 className="text-lg font-bold text-text-main">
        {isNotFound ? "Validation report not found" : "Unable to load validation report"}
      </h1>
      <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">{message}</p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {!isNotFound && (
          <Button type="button" variant="secondary" size="sm" onClick={() => router.refresh()}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </Button>
        )}
        <Button asChild size="sm">
          <Link href="/project-builder/validator">Go to Project Validator</Link>
        </Button>
      </div>
    </div>
  );
}
