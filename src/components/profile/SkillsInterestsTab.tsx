"use client";

import * as React from "react";
import { Loader2, Plus, Search, X } from "lucide-react";
import type { SkillCategory, SkillLevel, UserSkill } from "@/lib/profile/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PRESET_INTERESTS, SKILL_CATEGORIES, SKILL_LEVELS } from "./profile-constants";

interface SkillsInterestsTabProps {
  initialSkills: UserSkill[];
  initialInterests: string[];
  onSaved: (skills: UserSkill[], interests: string[]) => void;
}

export function SkillsInterestsTab({ initialSkills, initialInterests, onSaved }: SkillsInterestsTabProps) {
  const [skills, setSkills] = React.useState<UserSkill[]>(initialSkills);
  const [interests, setInterests] = React.useState<string[]>(initialInterests);
  const [skillSearch, setSkillSearch] = React.useState("");
  const [newSkillName, setNewSkillName] = React.useState("");
  const [newSkillCat, setNewSkillCat] = React.useState<SkillCategory>("language");
  const [newSkillLevel, setNewSkillLevel] = React.useState<SkillLevel>("Intermediate");
  const [customInterest, setCustomInterest] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  const handleAddSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed || skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) return;
    setSkills((prev) => [...prev, { id: `temp-${Date.now()}`, name: trimmed, category: newSkillCat, level: newSkillLevel }]);
    setNewSkillName("");
  };

  const toggleInterest = (domain: string) => {
    setInterests((prev) => (prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain]));
  };

  const handleAddCustomInterest = () => {
    const trimmed = customInterest.trim();
    if (!trimmed || interests.includes(trimmed)) return;
    setInterests((prev) => [...prev, trimmed]);
    setCustomInterest("");
  };

  const handleSave = async () => {
    setIsSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "skills_interests", skills, interests }),
      });
      const json = (await res.json()) as { data: unknown; error: string | null };
      if (!res.ok || json.error) {
        setErrorMessage(json.error ?? "Failed to save skills & interests.");
        return;
      }
      onSaved(skills, interests);
      setSuccessMessage("Skills & interests saved for Project Builder.");
    } catch {
      setErrorMessage("Network error while saving skills & interests.");
    } finally {
      setIsSaving(false);
    }
  };

  const visibleSkills = skillSearch.trim()
    ? skills.filter((s) => s.name.toLowerCase().includes(skillSearch.trim().toLowerCase()))
    : skills;
  const allDomainChips = Array.from(new Set([...PRESET_INTERESTS, ...interests]));

  return (
    <div className="space-y-6 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-text-main">Technical Skills</h2>
            <p className="text-xs text-text-secondary">Self-reported languages, frameworks, and tools.</p>
          </div>
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <Input aria-label="Search skills" placeholder="Search skills..." value={skillSearch} onChange={(e) => setSkillSearch(e.target.value)} className="pl-9" />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-[1fr_180px_150px_auto]">
          <Input placeholder="e.g. TypeScript, Next.js, PostgreSQL" value={newSkillName} onChange={(e) => setNewSkillName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddSkill(); } }} />
          <select aria-label="Skill category" value={newSkillCat} onChange={(e) => setNewSkillCat(e.target.value as SkillCategory)} className="h-11 rounded-lg border border-border-main bg-input-bg px-3 text-sm text-text-main">
            {SKILL_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <select aria-label="Skill level" value={newSkillLevel} onChange={(e) => setNewSkillLevel(e.target.value as SkillLevel)} className="h-11 rounded-lg border border-border-main bg-input-bg px-3 text-sm text-text-main">
            {SKILL_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <Button type="button" variant="secondary" onClick={handleAddSkill}><Plus className="h-4 w-4" /> Add</Button>
        </div>

        {visibleSkills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {visibleSkills.map((skill) => (
              <span key={skill.name} className="inline-flex items-center gap-2 rounded-full border border-border-main bg-bg-secondary px-3 py-1.5 text-xs text-text-main">
                <span>{skill.name}</span>
                <span className="text-accent-primary">· {skill.level}</span>
                <button type="button" aria-label={`Remove ${skill.name}`} onClick={() => setSkills((prev) => prev.filter((s) => s.name !== skill.name))} className="text-text-muted hover:text-danger-text">
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-text-muted">No skills added yet. Add languages, frameworks, or tools above.</p>
        )}
      </div>

      <div className="space-y-3 border-t border-border-main pt-5">
        <div>
          <h3 className="text-base font-bold text-text-main">Interests & Preferred Domains</h3>
          <p className="text-xs text-text-secondary">Used by Project Builder for tailored hackathon ideas.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {allDomainChips.map((domain) => (
            <button key={domain} type="button" onClick={() => toggleInterest(domain)} className={cn("min-h-[38px] rounded-full border px-3 text-xs font-medium transition-colors duration-150", interests.includes(domain) ? "border-accent-primary bg-accent-soft text-accent-primary" : "border-border-main bg-bg-secondary text-text-secondary hover:text-text-main")}>
              {domain}
            </button>
          ))}
        </div>

        <div className="flex max-w-md gap-2">
          <Label htmlFor="custom-interest" className="sr-only">Add custom interest</Label>
          <Input id="custom-interest" placeholder="Add another domain..." value={customInterest} onChange={(e) => setCustomInterest(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddCustomInterest(); } }} />
          <Button type="button" variant="secondary" onClick={handleAddCustomInterest}>Add</Button>
        </div>
      </div>

      {errorMessage && <p role="alert" className="rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger-text">{errorMessage}</p>}
      {successMessage && <p role="status" className="rounded-lg border border-accent-primary/35 bg-accent-soft px-3 py-2 text-xs text-text-main">{successMessage}</p>}

      <Button type="button" onClick={handleSave} disabled={isSaving}>
        {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
        Save Skills & Interests
      </Button>
    </div>
  );
}
