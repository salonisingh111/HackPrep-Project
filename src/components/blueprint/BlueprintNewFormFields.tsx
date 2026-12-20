"use client";

import * as React from "react";
import { Check, Plus, X } from "lucide-react";
import { DISCOVERY_TECH_OPTIONS } from "@/lib/idea-discovery/types";
import { getBlueprintFieldOptions } from "@/lib/blueprint/mappers";
import type { BlueprintProjectContext } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface BlueprintNewFormFieldsProps {
  context: BlueprintProjectContext;
  isDisabled: boolean;
  onChange: (next: BlueprintProjectContext) => void;
}

const TEXTAREA_CLASS =
  "flex w-full rounded-lg border border-border-main bg-input-bg px-3.5 py-2 text-sm text-text-main placeholder:text-text-muted focus:border-accent-primary focus:outline-none disabled:opacity-50";
const SELECT_CLASS =
  "flex min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3.5 py-2 text-sm text-text-main focus:border-accent-primary focus:outline-none disabled:opacity-50";

export function BlueprintNewFormFields({ context, isDisabled, onChange }: BlueprintNewFormFieldsProps) {
  const [featureDraft, setFeatureDraft] = React.useState("");
  const [skillDraft, setSkillDraft] = React.useState("");
  const [urlDraft, setUrlDraft] = React.useState("");

  const addTag = (field: "mainFeatures" | "teamSkills" | "userSuppliedApiLinks", value: string, clear: () => void) => {
    const clean = value.trim();
    if (!clean) return;
    if (!context[field].some((x) => x.toLowerCase() === clean.toLowerCase())) {
      onChange({ ...context, [field]: [...context[field], clean] });
    }
    clear();
  };

  const toggleTech = (tech: string) => {
    const exists = context.preferredTechnologies.includes(tech);
    onChange({
      ...context,
      preferredTechnologies: exists
        ? context.preferredTechnologies.filter((t) => t !== tech)
        : [...context.preferredTechnologies, tech],
    });
  };

  const { domainOptions, teamSizeOptions, durationOptions } = React.useMemo(
    () => getBlueprintFieldOptions(context),
    [context]
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="bp-name" className="text-xs font-semibold text-text-main">Project name *</label>
          <Input id="bp-name" value={context.projectName} onChange={(e) => onChange({ ...context, projectName: e.target.value })} placeholder="e.g. Smart Grocery Billing" disabled={isDisabled} required />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="bp-users" className="text-xs font-semibold text-text-main">Target users</label>
          <Input id="bp-users" value={context.targetUsers} onChange={(e) => onChange({ ...context, targetUsers: e.target.value })} placeholder="e.g. Cashiers and store owners" disabled={isDisabled} />
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-semibold text-text-main">Domain *</span>
        <div className="flex flex-wrap gap-1.5">
          {domainOptions.map((dom) => (
            <button key={dom} type="button" disabled={isDisabled} onClick={() => onChange({ ...context, domain: dom })} className={cn("inline-flex min-h-[36px] items-center gap-1 rounded-full border px-3 text-xs font-medium", context.domain === dom ? "border-accent-primary bg-accent-soft text-accent-primary" : "border-border-main bg-bg-secondary text-text-secondary hover:text-text-main")}>
              {context.domain === dom && <Check className="h-3 w-3" aria-hidden="true" />}{dom}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="bp-problem" className="text-xs font-semibold text-text-main">Problem statement *</label>
        <textarea id="bp-problem" rows={2} value={context.problemStatement} onChange={(e) => onChange({ ...context, problemStatement: e.target.value })} className={TEXTAREA_CLASS} disabled={isDisabled} required />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="bp-solution" className="text-xs font-semibold text-text-main">Proposed solution &amp; MVP scope *</label>
        <textarea id="bp-solution" rows={2} value={context.proposedSolution} onChange={(e) => onChange({ ...context, proposedSolution: e.target.value })} className={TEXTAREA_CLASS} disabled={isDisabled} required />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="bp-team-size" className="text-xs font-semibold text-text-main">Team size *</label>
          <select id="bp-team-size" value={context.teamSize} onChange={(e) => onChange({ ...context, teamSize: e.target.value })} disabled={isDisabled} className={SELECT_CLASS}>
            {teamSizeOptions.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="bp-time" className="text-xs font-semibold text-text-main">Development time *</label>
          <select id="bp-time" value={context.developmentTime} onChange={(e) => onChange({ ...context, developmentTime: e.target.value })} disabled={isDisabled} className={SELECT_CLASS}>
            {durationOptions.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-semibold text-text-main">Preferred technologies</span>
        <div className="flex flex-wrap gap-1.5">
          {DISCOVERY_TECH_OPTIONS.filter((t) => t !== "No Preference").map((tech) => {
            const active = context.preferredTechnologies.includes(tech);
            const { domainOptions, teamSizeOptions, durationOptions } = React.useMemo(
    () => getBlueprintFieldOptions(context),
    [context]
  );

  return (
              <button key={tech} type="button" disabled={isDisabled} onClick={() => toggleTech(tech)} className={cn("inline-flex min-h-[34px] items-center gap-1 rounded-full border px-3 text-xs", active ? "border-accent-primary bg-accent-soft text-accent-primary" : "border-border-main bg-bg-secondary text-text-secondary")}>
                {active && <Check className="h-3 w-3" aria-hidden="true" />}{tech}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="bp-feat" className="text-xs font-semibold text-text-main">Key MVP features</label>
          <div className="flex gap-1.5">
            <Input id="bp-feat" value={featureDraft} onChange={(e) => setFeatureDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag("mainFeatures", featureDraft, () => setFeatureDraft("")); } }} placeholder="Add feature..." />
            <Button type="button" variant="secondary" size="sm" onClick={() => addTag("mainFeatures", featureDraft, () => setFeatureDraft(""))}><Plus className="h-4 w-4" /></Button>
          </div>
          <div className="flex flex-wrap gap-1">{context.mainFeatures.map((f) => <span key={f} className="inline-flex items-center gap-1 rounded-full border border-border-main bg-bg-secondary px-2 py-0.5 text-[11px]">{f}<button type="button" onClick={() => onChange({ ...context, mainFeatures: context.mainFeatures.filter((x) => x !== f) })}><X className="h-3 w-3" /></button></span>)}</div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="bp-skills" className="text-xs font-semibold text-text-main">Team skills (optional)</label>
          <div className="flex gap-1.5">
            <Input id="bp-skills" value={skillDraft} onChange={(e) => setSkillDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag("teamSkills", skillDraft, () => setSkillDraft("")); } }} placeholder="Add skill..." />
            <Button type="button" variant="secondary" size="sm" onClick={() => addTag("teamSkills", skillDraft, () => setSkillDraft(""))}><Plus className="h-4 w-4" /></Button>
          </div>
          <div className="flex flex-wrap gap-1">{context.teamSkills.map((s) => <span key={s} className="inline-flex items-center gap-1 rounded-full border border-border-main bg-bg-secondary px-2 py-0.5 text-[11px]">{s}<button type="button" onClick={() => onChange({ ...context, teamSkills: context.teamSkills.filter((x) => x !== s) })}><X className="h-3 w-3" /></button></span>)}</div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="bp-api-links" className="text-xs font-semibold text-text-main">Official API documentation links you verified (optional)</label>
        <div className="flex gap-1.5">
          <Input id="bp-api-links" value={urlDraft} onChange={(e) => setUrlDraft(e.target.value)} placeholder="https://docs.provider.com/..." />
          <Button type="button" variant="secondary" size="sm" onClick={() => addTag("userSuppliedApiLinks", urlDraft, () => setUrlDraft(""))}>Add URL</Button>
        </div>
        {context.userSuppliedApiLinks.length > 0 && <div className="flex flex-wrap gap-1">{context.userSuppliedApiLinks.map((u) => <span key={u} className="inline-flex items-center gap-1 rounded-full border border-accent-primary/35 bg-accent-soft px-2 py-0.5 text-[11px] text-accent-primary">{u}<button type="button" onClick={() => onChange({ ...context, userSuppliedApiLinks: context.userSuppliedApiLinks.filter((x) => x !== u) })}><X className="h-3 w-3" /></button></span>)}</div>}
      </div>
    </div>
  );
}
