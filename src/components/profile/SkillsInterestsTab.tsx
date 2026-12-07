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
    if (!trimmed) return;
    if (skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) return;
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
    <div className="space-y-6 rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/88 p-6">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#F4F5F2]">Technical Skills</h2>
            <p className="text-xs text-[#A5B0AA]">Self-reported languages, frameworks, and tools.</p>
          </div>
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A5B0AA]" />
            <Input aria-label="Search skills" placeholder="Search skills..." value={skillSearch} onChange={(e) => setSkillSearch(e.target.value)} className="pl-9" />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-[1fr_180px_150px_auto]">
          <Input placeholder="e.g. TypeScript, Next.js, PostgreSQL" value={newSkillName} onChange={(e) => setNewSkillName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddSkill(); } }} />
          <select aria-label="Skill category" value={newSkillCat} onChange={(e) => setNewSkillCat(e.target.value as SkillCategory)} className="h-11 rounded-lg border border-[#9BEBC7]/20 bg-[#050B09] px-3 text-sm text-[#F4F5F2]">
            {SKILL_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <select aria-label="Skill level" value={newSkillLevel} onChange={(e) => setNewSkillLevel(e.target.value as SkillLevel)} className="h-11 rounded-lg border border-[#9BEBC7]/20 bg-[#050B09] px-3 text-sm text-[#F4F5F2]">
            {SKILL_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <Button type="button" variant="secondary" onClick={handleAddSkill}><Plus className="h-4 w-4" /> Add</Button>
        </div>

        {visibleSkills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {visibleSkills.map((skill) => (
              <span key={skill.name} className="inline-flex items-center gap-2 rounded-full border border-[#9BEBC7]/20 bg-[#0B1511] px-3 py-1.5 text-xs text-[#F4F5F2]">
                <span>{skill.name}</span>
                <span className="text-[#9BEBC7]">· {skill.level}</span>
                <button type="button" aria-label={`Remove ${skill.name}`} onClick={() => setSkills((prev) => prev.filter((s) => s.name !== skill.name))} className="text-[#A5B0AA] hover:text-rose-300">
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#A5B0AA]">No skills added yet. Add languages, frameworks, or tools above.</p>
        )}
      </div>

      <div className="space-y-3 border-t border-[#9BEBC7]/10 pt-5">
        <div>
          <h3 className="text-base font-bold text-[#F4F5F2]">Interests & Preferred Domains</h3>
          <p className="text-xs text-[#A5B0AA]">Used by Project Builder for tailored hackathon ideas.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {allDomainChips.map((domain) => (
            <button key={domain} type="button" onClick={() => toggleInterest(domain)} className={cn("min-h-[38px] rounded-full border px-3 text-xs font-medium transition-colors duration-150", interests.includes(domain) ? "border-[#62E6AE] bg-[#62E6AE]/15 text-[#62E6AE]" : "border-[#9BEBC7]/15 bg-[#0B1511] text-[#A5B0AA] hover:text-[#F4F5F2]")}>
              {domain}
            </button>
          ))}
        </div>

        <div className="flex gap-2 max-w-md">
          <Label htmlFor="custom-interest" className="sr-only">Add custom interest</Label>
          <Input id="custom-interest" placeholder="Add another domain..." value={customInterest} onChange={(e) => setCustomInterest(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddCustomInterest(); } }} />
          <Button type="button" variant="secondary" onClick={handleAddCustomInterest}>Add</Button>
        </div>
      </div>

      {errorMessage && <p role="alert" className="rounded-lg border border-rose-400/30 bg-rose-950/35 px-3 py-2 text-xs text-rose-200">{errorMessage}</p>}
      {successMessage && <p role="status" className="rounded-lg border border-[#62E6AE]/35 bg-[#0B1511] px-3 py-2 text-xs text-[#9BEBC7]">{successMessage}</p>}

      <Button type="button" onClick={handleSave} disabled={isSaving}>
        {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
        Save Skills & Interests
      </Button>
    </div>
  );
}
