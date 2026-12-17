"use client";

import * as React from "react";
import { CheckCircle2, Link2, ShieldAlert } from "lucide-react";
import type { ApiServiceItem } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type VerifKey = keyof ApiServiceItem["verification"];
const FIELD_LABELS: Record<VerifKey, string> = {
  documentation_url: "Official documentation",
  pricing: "Free tier & pricing",
  free_limits: "Rate / free limits",
  authentication: "Authentication",
};

interface ApiVerificationCardProps {
  item: ApiServiceItem;
  isReadOnly: boolean;
  onSaveVerification: (next: ApiServiceItem) => void;
}

export function ApiVerificationCard({ item, isReadOnly, onSaveVerification }: ApiVerificationCardProps) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [formVals, setFormVals] = React.useState<Record<VerifKey, string>>({
    documentation_url: item.verification.documentation_url.value ?? "",
    pricing: item.verification.pricing.value ?? "",
    free_limits: item.verification.free_limits.value ?? "",
    authentication: item.verification.authentication.value ?? "",
  });

  const allVerified = (Object.keys(FIELD_LABELS) as VerifKey[]).every(
    (k) => item.verification[k].status === "verified"
  );

  const save = () => {
    const nextV = { ...item.verification };
    (Object.keys(FIELD_LABELS) as VerifKey[]).forEach((k) => {
      const val = formVals[k].trim();
      nextV[k] = val ? { status: "verified", value: val } : { status: "unverified", value: null };
    });
    onSaveVerification({ ...item, verification: nextV });
    setIsEditing(false);
  };

  return (
    <div className="space-y-3 rounded-xl border border-border-main bg-bg-secondary/60 p-4 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-text-main">{item.name} {item.optional ? "(optional)" : ""}</p>
          <p className="text-text-secondary">{item.purpose}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-warning-border bg-warning-bg px-2.5 py-0.5 text-[10px] font-semibold text-warning-text">
          <ShieldAlert className="h-3 w-3" aria-hidden="true" />
          {allVerified ? "Verified" : "Unverified"}
        </span>
      </div>

      {isEditing ? (
        <div className="space-y-2 rounded-lg border border-border-main bg-bg-card p-3">
          {(Object.keys(FIELD_LABELS) as VerifKey[]).map((k) => (
            <div key={k} className="space-y-1">
              <label className="block text-[11px] font-semibold text-text-main">{FIELD_LABELS[k]}</label>
              <Input value={formVals[k]} onChange={(e) => setFormVals((p) => ({ ...p, [k]: e.target.value }))} placeholder={`Enter verified ${FIELD_LABELS[k].toLowerCase()}...`} className="h-9 text-xs" />
            </div>
          ))}
          <div className="flex gap-2 pt-1">
            <Button type="button" size="sm" onClick={save}>Save verified details</Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setIsEditing(false)}>Cancel</Button>
          </div>
        </div>
      ) : (
        <dl className="divide-y divide-border-main">
          {(Object.keys(FIELD_LABELS) as VerifKey[]).map((k) => {
            const vf = item.verification[k];
            return (
              <div key={k} className="flex items-center justify-between gap-2 py-1.5">
                <dt className="text-text-secondary">{FIELD_LABELS[k]}</dt>
                <dd>
                  {vf.status === "verified" && vf.value ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> {vf.value}
                    </span>
                  ) : (
                    <span className="rounded-full border border-warning-border bg-warning-bg px-2 py-0.5 text-[10px] font-semibold text-warning-text">Not verified</span>
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      )}

      <p className="text-[11px] text-text-muted">{item.limitations_note}</p>
      {!isReadOnly && !isEditing && (
        <Button type="button" variant="secondary" size="sm" onClick={() => setIsEditing(true)}>
          <Link2 className="h-3.5 w-3.5" aria-hidden="true" /> Add documentation link / Mark as verified
        </Button>
      )}
    </div>
  );
}
