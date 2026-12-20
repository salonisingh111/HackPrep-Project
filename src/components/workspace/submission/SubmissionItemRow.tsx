"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Check, ExternalLink, FileText, Link2, Trash2, Users } from "lucide-react";
import type { WorkspaceDocument, WorkspaceMember, WorkspaceSubmissionItem } from "@/lib/workspace/types";
import { Input } from "@/components/ui/input";
import { findLinkedDocument, isDocumentsItem, isTeamDetailsItem, isValidHttpUrl, itemRequiresLink } from "./submission-utils";

interface SubmissionItemRowProps {
  projectId: string;
  item: WorkspaceSubmissionItem;
  members: WorkspaceMember[];
  documents: WorkspaceDocument[];
  isOwner: boolean;
  canEdit: boolean;
  isLocked: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onUpdate: (id: string, p: { status?: "open" | "ready"; link?: string | null; note?: string; ownerId?: string | null; required?: boolean; linkedDocId?: string | null }) => Promise<boolean>;
  onMove: (id: string, dir: -1 | 1) => void;
  onDelete: (id: string) => void;
}

export function SubmissionItemRow({
  projectId, item, members, documents, isOwner, canEdit, isLocked, canMoveUp, canMoveDown, onUpdate, onMove, onDelete,
}: SubmissionItemRowProps) {
  const [linkDraft, setLinkDraft] = React.useState(item.link ?? "");
  const [noteDraft, setNoteDraft] = React.useState(item.note);
  const [urlError, setUrlError] = React.useState<string | null>(null);
  const [checkedFormatAt, setCheckedFormatAt] = React.useState<string | null>(null);
  const [isFlashing, setIsFlashing] = React.useState(false);

  React.useEffect(() => { setLinkDraft(item.link ?? ""); }, [item.link]);
  React.useEffect(() => { setNoteDraft(item.note); }, [item.note]);

  const isReady = item.status === "ready";
  const needsUrl = itemRequiresLink(item);
  const linkedDoc = findLinkedDocument(item, documents);

  const handleToggleStatus = async () => {
    if (!canEdit || isLocked) return;
    if (!isReady && needsUrl && !isValidHttpUrl(linkDraft)) {
      setUrlError("Enter a valid http(s) URL before marking Ready.");
      return;
    }
    setUrlError(null);
    const nextStatus = isReady ? "open" : "ready";
    const ok = await onUpdate(item.id, { status: nextStatus, link: linkDraft.trim() || null });
    if (ok && nextStatus === "ready") {
      setIsFlashing(true);
      setTimeout(() => setIsFlashing(false), 1200);
    }
  };

  const commitLink = async () => {
    const val = linkDraft.trim() || null;
    if (val) {
      const okFormat = isValidHttpUrl(val);
      setCheckedFormatAt(`${okFormat ? "Valid URL format" : "Invalid URL format"} · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
      setUrlError(needsUrl && !okFormat ? "Valid http(s) URL required." : null);
    } else setCheckedFormatAt(null);
    if (val !== (item.link ?? null)) await onUpdate(item.id, { link: val });
  };

  return (
    <div className={`hp-row-collapse space-y-2.5 rounded-xl border p-3.5 text-xs ${isFlashing ? "hp-live-flash" : ""} ${isReady ? "border-accent-primary/40 bg-accent-soft/30" : "border-border-main bg-bg-secondary/50"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" disabled={!canEdit || isLocked} onClick={() => void handleToggleStatus()} className="inline-flex min-h-[36px] items-center gap-2 text-left font-semibold text-text-main disabled:opacity-75">
          <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border ${isReady ? "border-accent-primary bg-accent-primary text-accent-primary-fg" : "border-border-main bg-input-bg"}`}>
            {isReady && <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth={2.2}><path d="M3 8.5 6.5 12 13 4.5" className="hp-check-draw" /></svg>}
          </span>
          <span>{item.title}</span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${isReady ? "bg-accent-soft text-accent-primary" : "bg-bg-card text-text-secondary"}`}>{isReady ? "Ready" : "Open"}</span>
          {isOwner && !isLocked ? (
            <button type="button" onClick={() => void onUpdate(item.id, { required: !item.required })} className="rounded-full border border-border-main bg-bg-card px-2 py-0.5 text-[10px] font-medium text-text-secondary hover:text-text-main">
              {item.required ? "Required" : "Optional"}
            </button>
          ) : (
            <span className="text-[10px] text-text-muted">{item.required ? "Required" : "Optional"}</span>
          )}
          {isOwner && !isLocked && (
            <>
              <button type="button" aria-label={`Move ${item.title} up`} disabled={!canMoveUp} onClick={() => onMove(item.id, -1)} className="inline-flex h-7 w-7 items-center justify-center rounded text-text-muted hover:text-text-main disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
              <button type="button" aria-label={`Move ${item.title} down`} disabled={!canMoveDown} onClick={() => onMove(item.id, 1)} className="inline-flex h-7 w-7 items-center justify-center rounded text-text-muted hover:text-text-main disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
              {item.source !== "template" && <button type="button" aria-label={`Delete ${item.title}`} onClick={() => onDelete(item.id)} className="inline-flex h-7 w-7 items-center justify-center rounded text-text-muted hover:text-danger-text"><Trash2 className="h-3.5 w-3.5" /></button>}
            </>
          )}
        </div>
      </div>

      {urlError && <p role="alert" className="text-[11px] font-medium text-danger-text">{urlError}</p>}

      <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <div className="space-y-1">
          <Input value={linkDraft} disabled={!canEdit || isLocked} onChange={(e) => setLinkDraft(e.target.value)} onBlur={() => void commitLink()} placeholder={needsUrl ? "https://... (required to mark Ready)" : "URL or external link..."} aria-label={`${item.title} link`} />
          {checkedFormatAt && <p className="inline-flex items-center gap-1 text-[10px] text-text-muted"><Link2 className="h-3 w-3" />{checkedFormatAt}</p>}
        </div>
        <Input value={noteDraft} disabled={!canEdit || isLocked} onChange={(e) => setNoteDraft(e.target.value)} onBlur={() => { if (noteDraft.trim() !== item.note) void onUpdate(item.id, { note: noteDraft.trim() }); }} placeholder="Short note..." aria-label={`${item.title} note`} />
        <select aria-label={`Owner for ${item.title}`} disabled={!isOwner || isLocked} value={item.ownerId ?? ""} onChange={(e) => void onUpdate(item.id, { ownerId: e.target.value || null })} className="min-h-[42px] rounded-lg border border-border-main bg-input-bg px-2.5 text-xs text-text-main disabled:opacity-65">
          <option value="">Unassigned</option>
          {members.map((m) => <option key={m.userId} value={m.userId}>{m.fullName}</option>)}
        </select>
      </div>

      {(isDocumentsItem(item) || linkedDoc) && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-main bg-bg-card/70 px-3 py-1.5 text-[11px]">
          {linkedDoc ? (
            <span className="inline-flex items-center gap-1.5 text-text-secondary">
              <FileText className="h-3.5 w-3.5 text-accent-primary" />
              <Link href={`/workspace/${encodeURIComponent(projectId)}/docs?doc=${encodeURIComponent(linkedDoc.id)}`} className="font-semibold text-accent-primary hover:underline">{linkedDoc.title}</Link>
              <span>· Updated {new Date(linkedDoc.updatedAt).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
            </span>
          ) : <span className="text-text-muted">No workspace doc linked</span>}
          {canEdit && !isLocked && documents.length > 0 && (
            <select aria-label={`Link document for ${item.title}`} value={item.linkedDocId ?? ""} onChange={(e) => void onUpdate(item.id, { linkedDocId: e.target.value || null })} className="h-7 rounded border border-border-main bg-input-bg px-2 text-[11px] text-text-main">
              <option value="">Link workspace doc...</option>
              {documents.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
            </select>
          )}
        </div>
      )}

      {isTeamDetailsItem(item) && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-accent-primary/25 bg-accent-soft/20 px-3 py-1.5 text-[11px] text-text-main">
          <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-accent-primary" /> Team Hub sync: {members.length} active member{members.length === 1 ? "" : "s"} ({members.map((m) => m.fullName).slice(0, 4).join(", ")})</span>
          <Link href="/team-hub" className="inline-flex items-center gap-1 font-semibold text-accent-primary hover:underline"><Users className="h-3 w-3" /> Team Hub <ExternalLink className="h-3 w-3" /></Link>
        </div>
      )}
    </div>
  );
}
