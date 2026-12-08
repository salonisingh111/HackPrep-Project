"use client";

import * as React from "react";
import { Globe, Loader2, Lock, ShieldCheck } from "lucide-react";
import type { PrivacySettings } from "@/lib/settings/types";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { PRIVACY_FIELD_TOGGLES } from "./settings-options";

interface SettingsPrivacySectionProps {
  initial: PrivacySettings;
  onSaved: (next: PrivacySettings) => void;
}

export function SettingsPrivacySection({ initial, onSaved }: SettingsPrivacySectionProps) {
  const [privacy, setPrivacy] = React.useState<PrivacySettings>(initial);
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  const handleTogglePublic = (isPublic: boolean) => {
    setPrivacy((prev) => ({
      ...prev,
      isPublic,
      allowDiscovery: isPublic ? prev.allowDiscovery : false,
    }));
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "privacy", privacy }),
      });
      const json = (await res.json()) as { data: { privacy?: PrivacySettings } | null; error: string | null };
      if (!res.ok || json.error) {
        setErrorMsg(json.error ?? "Failed to save privacy settings.");
        return;
      }
      const next = json.data?.privacy ?? privacy;
      setPrivacy(next);
      onSaved(next);
      setSuccessMsg("Privacy & visibility rules saved.");
    } catch {
      setErrorMsg("Network error while updating privacy settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const visibilityLabel = !privacy.isPublic
    ? "Private Profile"
    : privacy.allowDiscovery
      ? "Public & Discoverable"
      : "Public (Hidden from Discovery)";

  return (
    <div className="hp-fade-up space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border-main pb-4">
        <div>
          <h2 className="text-lg font-bold text-text-main">Privacy & Visibility</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Control profile discovery and which portfolio attributes appear publicly.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border-main bg-bg-secondary px-3 py-1 text-xs font-medium text-text-main">
          {privacy.isPublic ? <Globe className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" /> : <Lock className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />}
          {visibilityLabel}
        </span>
      </header>

      <div className="divide-y divide-border-main border-b border-border-main">
        <div className="flex items-center justify-between gap-4 py-[var(--row-py,1rem)]">
          <div>
            <label htmlFor="priv-public" className="text-sm font-medium text-text-main">Public Profile</label>
            <p className="text-xs text-text-secondary">Turn off to keep your profile private. Private profiles never appear in public discovery.</p>
          </div>
          <Switch id="priv-public" checked={privacy.isPublic} disabled={isSaving} ariaLabel="Toggle public profile" onCheckedChange={handleTogglePublic} />
        </div>

        {PRIVACY_FIELD_TOGGLES.map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-4 py-[var(--row-py,1rem)]">
            <div>
              <label htmlFor={item.id} className="text-sm font-medium text-text-main">{item.label}</label>
              <p className="text-xs text-text-secondary">{item.description}</p>
            </div>
            <Switch
              id={item.id}
              checked={privacy[item.key]}
              disabled={isSaving || !privacy.isPublic}
              ariaLabel={item.label}
              onCheckedChange={(v) => {
                setPrivacy((prev) => ({ ...prev, [item.key]: v }));
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
            />
          </div>
        ))}
      </div>

      <p className="flex items-start gap-2 rounded-xl border border-border-main bg-bg-secondary px-3.5 py-2.5 text-xs text-text-secondary">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary" aria-hidden="true" />
        Registered email addresses and credentials are never returned by public discovery endpoints or public RLS queries.
      </p>

      {errorMsg && <p role="alert" className="rounded-lg border border-danger-border bg-danger-bg px-3.5 py-2.5 text-xs text-danger-text">{errorMsg}</p>}
      {successMsg && <p role="status" className="text-xs font-medium text-accent-primary">{successMsg}</p>}

      <div className="flex justify-end">
        <Button type="button" onClick={handleSave} disabled={isSaving}>
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          Save Privacy Settings
        </Button>
      </div>
    </div>
  );
}
