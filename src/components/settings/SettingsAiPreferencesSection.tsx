"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2 } from "lucide-react";
import {
  AI_DOMAIN_OPTIONS,
  AI_TECHNOLOGY_OPTIONS,
  type AiProjectPreferences,
} from "@/lib/settings/types";
import { Button } from "@/components/ui/button";
import { AiSelectDefaultsGrid } from "./AiSelectDefaultsGrid";
import { SettingsTechMultiSelect } from "./SettingsTechMultiSelect";

interface SettingsAiPreferencesSectionProps {
  initial: AiProjectPreferences;
  onSaved: (next: AiProjectPreferences) => void;
}

export function SettingsAiPreferencesSection({
  initial,
  onSaved,
}: SettingsAiPreferencesSectionProps) {
  const [prefs, setPrefs] = React.useState<AiProjectPreferences>(initial);
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  const updateField = <K extends keyof AiProjectPreferences>(
    key: K,
    val: AiProjectPreferences[K]
  ) => {
    setPrefs((prev) => ({ ...prev, [key]: val }));
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "ai", aiPreferences: prefs }),
      });
      const json = (await res.json()) as {
        data: { aiPreferences?: AiProjectPreferences } | null;
        error: string | null;
      };
      if (!res.ok || json.error) {
        setErrorMsg(json.error ?? "Failed to save AI & project preferences.");
        return;
      }
      const saved = json.data?.aiPreferences ?? prefs;
      setPrefs(saved);
      onSaved(saved);
      setSuccessMsg("Preferences saved as defaults for Project Builder.");
    } catch {
      setErrorMsg("Network error while saving AI preferences.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="hp-fade-up space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border-main pb-4">
        <div>
          <h2 className="text-lg font-bold text-text-main">AI & Project Preferences</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Save default domains, stack, team size, and scope for Project Builder. You can override any field per project.
          </p>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link href="/project-builder/idea-generator">
            Open Idea Generator
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </header>

      <SettingsTechMultiSelect
        id="ai-domains"
        label="Preferred Domains"
        description="Pre-fills interests and problem spaces in Project Builder."
        options={AI_DOMAIN_OPTIONS}
        selected={prefs.preferredDomains}
        placeholder="Add custom domain..."
        disabled={isSaving}
        onChange={(v) => updateField("preferredDomains", v)}
      />

      <div className="border-t border-border-main pt-6">
        <SettingsTechMultiSelect
          id="ai-tech"
          label="Preferred Technologies"
          description="Select multiple languages, frameworks, or databases to bias AI stacks."
          options={AI_TECHNOLOGY_OPTIONS}
          selected={prefs.preferredTechnologies}
          placeholder="Add custom technology..."
          disabled={isSaving}
          onChange={(v) => updateField("preferredTechnologies", v)}
        />
      </div>

      <AiSelectDefaultsGrid prefs={prefs} disabled={isSaving} onChange={updateField} />

      {errorMsg && <p role="alert" className="rounded-lg border border-danger-border bg-danger-bg px-3.5 py-2.5 text-xs text-danger-text">{errorMsg}</p>}
      {successMsg && <p role="status" className="text-xs font-medium text-accent-primary">{successMsg}</p>}

      <div className="flex justify-end border-t border-border-main pt-4">
        <Button type="submit" disabled={isSaving}>
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          Save Preferences
        </Button>
      </div>
    </form>
  );
}
