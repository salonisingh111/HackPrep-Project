import type { AchievementPosition, HackathonMode, PreparationStatus } from "@/lib/profile/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ACHIEVEMENT_POSITIONS, HACKATHON_MODES, PREPARATION_STATUSES } from "./profile-constants";
import type { HackathonModalInitial } from "./HackathonRecordModal";

interface HackathonModalFieldsProps {
  form: HackathonModalInitial;
  onChange: <K extends keyof HackathonModalInitial>(key: K, value: HackathonModalInitial[K]) => void;
}

export function HackathonModalFields({ form, onChange }: HackathonModalFieldsProps) {
  const selectClass = "h-11 w-full rounded-lg border border-[#9BEBC7]/20 bg-[#050B09] px-3 text-sm text-[#F4F5F2]";

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="hk-name">Hackathon Name *</Label><Input id="hk-name" value={form.hackathonName} onChange={(e) => onChange("hackathonName", e.target.value)} required /></div>
      {form.recordType !== "achievement" && <div className="space-y-1.5"><Label htmlFor="hk-org">Organizer</Label><Input id="hk-org" value={form.organizer} onChange={(e) => onChange("organizer", e.target.value)} /></div>}
      {form.recordType !== "preparation" ? (
        <div className="space-y-1.5"><Label htmlFor="hk-year">Year *</Label><Input id="hk-year" type="number" min={2000} max={2100} value={form.year} onChange={(e) => onChange("year", Number(e.target.value))} required /></div>
      ) : (
        <div className="space-y-1.5"><Label htmlFor="hk-date">Event / Deadline Date</Label><Input id="hk-date" placeholder="e.g. Oct 2026" value={form.eventDate} onChange={(e) => onChange("eventDate", e.target.value)} /></div>
      )}
      {form.recordType !== "achievement" && <div className="space-y-1.5"><Label htmlFor="hk-domain">Domain</Label><Input id="hk-domain" placeholder="e.g. AI, FinTech" value={form.domain} onChange={(e) => onChange("domain", e.target.value)} /></div>}

      {form.recordType === "participation" && (
        <>
          <div className="space-y-1.5"><Label htmlFor="hk-mode">Mode</Label><select id="hk-mode" value={form.mode} onChange={(e) => onChange("mode", e.target.value as HackathonMode)} className={selectClass}>{HACKATHON_MODES.map((m) => <option key={m} value={m}>{m}</option>)}</select></div>
          <div className="space-y-1.5"><Label htmlFor="hk-team">Team Name</Label><Input id="hk-team" value={form.teamName} onChange={(e) => onChange("teamName", e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="hk-proj">Project Name</Label><Input id="hk-proj" value={form.projectName} onChange={(e) => onChange("projectName", e.target.value)} /></div>
          <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="hk-part-ach">Achievement / Outcome</Label><select id="hk-part-ach" value={form.achievement} onChange={(e) => onChange("achievement", e.target.value)} className={selectClass}>{ACHIEVEMENT_POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}</select></div>
        </>
      )}

      {form.recordType === "achievement" && (
        <>
          <div className="space-y-1.5"><Label htmlFor="hk-pos">Position / Award</Label><select id="hk-pos" value={form.position} onChange={(e) => onChange("position", e.target.value as AchievementPosition)} className={selectClass}>{ACHIEVEMENT_POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}</select></div>
          <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="hk-ach-proj">Project Name</Label><Input id="hk-ach-proj" value={form.projectName} onChange={(e) => onChange("projectName", e.target.value)} /></div>
          <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="hk-ach-desc">Short Description</Label><Input id="hk-ach-desc" value={form.description} onChange={(e) => onChange("description", e.target.value)} /></div>
          <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="hk-proof">Certificate / Proof URL</Label><Input id="hk-proof" type="url" placeholder="https://..." value={form.proofUrl} onChange={(e) => onChange("proofUrl", e.target.value)} /></div>
        </>
      )}

      {form.recordType === "preparation" && (
        <>
          <div className="space-y-1.5"><Label htmlFor="hk-prep">Preparation Status</Label><select id="hk-prep" value={form.preparationStatus} onChange={(e) => onChange("preparationStatus", e.target.value as PreparationStatus)} className={selectClass}>{PREPARATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
          <div className="space-y-1.5"><Label htmlFor="hk-tstat">Team Status</Label><Input id="hk-tstat" value={form.teamStatus} onChange={(e) => onChange("teamStatus", e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="hk-istat">Project Idea Status</Label><Input id="hk-istat" value={form.projectIdeaStatus} onChange={(e) => onChange("projectIdeaStatus", e.target.value)} /></div>
          <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="hk-url">Official Hackathon URL</Label><Input id="hk-url" type="url" placeholder="https://..." value={form.officialUrl} onChange={(e) => onChange("officialUrl", e.target.value)} /></div>
        </>
      )}
    </div>
  );
}
