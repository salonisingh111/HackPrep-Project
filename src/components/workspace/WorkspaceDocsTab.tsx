"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, Sparkles, Users } from "lucide-react";
import type {
  WorkspaceDocument, WorkspaceDocumentKind, WorkspaceDocumentVersion,
  WorkspaceMember, WorkspaceSubmissionItem, WorkspaceTask,
} from "@/lib/workspace/types";
import { copyTextToClipboard } from "@/lib/idea-discovery/format";
import { Button } from "@/components/ui/button";
import { DocsSidebar } from "./docs/DocsSidebar";
import { DocsToolbar } from "./docs/DocsToolbar";
import { DecisionLogEditor } from "./docs/DecisionLogEditor";
import { DocVersionsDrawer } from "./docs/DocVersionsDrawer";
import { DocBlueprintCompareModal, DocConflictModal, DocSubmissionModal } from "./docs/DocModals";
import { DocLinkedTasks } from "./docs/DocLinkedTasks";
import { useDocEditorSync } from "./docs/useDocEditorSync";
import {
  decisionEntriesToMarkdown, exportDocumentAsPdf, insertMarkdownSyntax,
  parseDecisionEntries, renderMarkdownHtml, type MarkdownAction,
} from "./docs/docs-utils";

interface WorkspaceDocsTabProps {
  projectId: string;
  blueprintRevision: number | null;
  currentUserId: string;
  members: WorkspaceMember[];
  canEdit: boolean;
  documents: WorkspaceDocument[];
  documentVersions: WorkspaceDocumentVersion[];
  tasks: WorkspaceTask[];
  submissionItems: WorkspaceSubmissionItem[];
  blueprintDocsBySection: Record<string, string>;
  lastRemoteUpdate: { doc: WorkspaceDocument; actorName: string } | null;
  onClearRemoteUpdate: () => void;
  onCreateDocument: (input: { kind: WorkspaceDocumentKind; title: string }) => Promise<WorkspaceDocument | null>;
  onSaveDocument: (i: { id: string; content: string; forceVersion?: boolean; isRestore?: boolean }) => Promise<WorkspaceDocument | null>;
  onLinkTasks: (docId: string, linkedTaskIds: string[]) => Promise<void>;
  onAddToSubmission: (docId: string, submissionItemId: string, markReady: boolean) => Promise<void>;
}

export function WorkspaceDocsTab(props: WorkspaceDocsTabProps) {
  const { projectId, blueprintRevision, currentUserId, members, canEdit, documents, documentVersions, tasks, submissionItems, blueprintDocsBySection, lastRemoteUpdate } = props;
  const searchParams = useSearchParams();
  const [selectedId, setSelectedId] = React.useState(() => searchParams.get("doc") || documents[0]?.id || "");
  const [draftContent, setDraftContent] = React.useState("");
  const [isPreview, setIsPreview] = React.useState(false);
  const [isCopied, setIsCopied] = React.useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = React.useState(false);
  const [isConflictOpen, setIsConflictOpen] = React.useState(false);
  const [isBlueprintOpen, setIsBlueprintOpen] = React.useState(false);
  const [isSubOpen, setIsSubOpen] = React.useState(false);
  const [isRestoredFlash, setIsRestoredFlash] = React.useState(false);
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);

  const selectedDoc = documents.find((d) => d.id === selectedId) ?? documents[0] ?? null;
  const isDirty = Boolean(selectedDoc && draftContent !== selectedDoc.content);
  const isDecisionLog = selectedDoc?.kind === "decision_log";
  const meName = members.find((m) => m.userId === currentUserId)?.fullName ?? "Teammate";

  React.useEffect(() => {
    const qDoc = searchParams.get("doc");
    if (qDoc && documents.some((d) => d.id === qDoc)) setSelectedId(qDoc);
  }, [searchParams, documents]);

  React.useEffect(() => {
    if (selectedDoc) setDraftContent(selectedDoc.content);
    setIsPreview(false);
  }, [selectedDoc?.id]);

  React.useEffect(() => {
    if (selectedDoc && !isDirty && lastRemoteUpdate?.doc.id !== selectedDoc.id) setDraftContent(selectedDoc.content);
  }, [selectedDoc?.content]);

  const { saveState, savedAtLabel, editingPeers, performSave } = useDocEditorSync({
    projectId, currentUserId, members, selectedDoc, draftContent, isDirty, canEdit,
    onSaveDoc: props.onSaveDocument, onSavedClean: (saved) => setDraftContent(saved.content),
  });

  const docVersions = React.useMemo(() => documentVersions.filter((v) => v.documentId === selectedDoc?.id), [documentVersions, selectedDoc?.id]);
  const hasConflict = Boolean(selectedDoc && isDirty && lastRemoteUpdate?.doc.id === selectedDoc.id);
  const blueprintText = selectedDoc?.sourceBlueprintSection ? blueprintDocsBySection[selectedDoc.sourceBlueprintSection] ?? "" : "";
  const hasBlueprintUpdate = Boolean(blueprintText && selectedDoc && blueprintText.trim() !== selectedDoc.content.trim());
  const exportMarkdown = selectedDoc ? (isDecisionLog ? decisionEntriesToMarkdown(selectedDoc.title, parseDecisionEntries(draftContent)) : draftContent) : "";

  const handleFormat = (action: MarkdownAction) => {
    if (!textareaRef.current || !canEdit) return;
    const { nextValue, cursorPos } = insertMarkdownSyntax(textareaRef.current, action);
    setDraftContent(nextValue);
    requestAnimationFrame(() => { textareaRef.current?.focus(); textareaRef.current?.setSelectionRange(cursorPos, cursorPos); });
  };

  const handleRestore = async (ver: WorkspaceDocumentVersion) => {
    if (!selectedDoc || !canEdit) return;
    setDraftContent(ver.content);
    const saved = await props.onSaveDocument({ id: selectedDoc.id, content: ver.content, forceVersion: true, isRestore: true });
    if (saved) { setIsRestoredFlash(true); setTimeout(() => setIsRestoredFlash(false), 1200); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <DocsSidebar documents={documents} selectedId={selectedDoc?.id ?? ""} canEdit={canEdit} onSelect={setSelectedId} onCreate={async (kind, title) => { const d = await props.onCreateDocument({ kind, title }); if (d) setSelectedId(d.id); }} />
      {selectedDoc ? (
        <section className={`space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] ${isRestoredFlash ? "hp-restored-flash" : ""}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-text-main">{selectedDoc.title}</h2>
              {selectedDoc.sourceBlueprintSection && blueprintRevision && (
                <span className="mt-1 inline-flex items-center rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-primary">Imported from Blueprint · Rev {blueprintRevision}</span>
              )}
            </div>
            {editingPeers.length > 0 && <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-primary/30 bg-accent-soft/40 px-3 py-1 text-xs font-medium text-accent-primary"><Users className="h-3.5 w-3.5" />{editingPeers.join(", ")} is also editing</span>}
          </div>
          {hasConflict && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-text-main">
              <span className="flex items-center gap-2 font-medium"><AlertTriangle className="h-4 w-4 text-amber-500" />{lastRemoteUpdate?.actorName ?? "A teammate"} updated this document while you have unsaved edits.</span>
              <Button type="button" size="sm" variant="secondary" onClick={() => setIsConflictOpen(true)}>Review changes</Button>
            </div>
          )}
          {hasBlueprintUpdate && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-accent-primary/30 bg-accent-soft/25 px-4 py-2.5 text-xs text-text-main">
              <span className="flex items-center gap-2 font-medium"><Sparkles className="h-4 w-4 text-accent-primary" />Blueprint updated — new content available for this section.</span>
              <Button type="button" size="sm" variant="secondary" onClick={() => setIsBlueprintOpen(true)}>Compare</Button>
            </div>
          )}
          <DocsToolbar saveState={saveState} savedAtLabel={savedAtLabel} isPreview={isPreview} isDecisionLog={Boolean(isDecisionLog)} canEdit={canEdit} isCopied={isCopied} versionCount={docVersions.length} onFormat={handleFormat} onTogglePreview={() => setIsPreview((v) => !v)} onManualSave={() => void performSave(true)} onOpenHistory={() => setIsHistoryOpen(true)} onCopyMarkdown={() => { void copyTextToClipboard(exportMarkdown).then((ok) => { if (ok) { setIsCopied(true); setTimeout(() => setIsCopied(false), 1800); } }); }} onExportPdf={() => exportDocumentAsPdf(selectedDoc.title, exportMarkdown)} onOpenAddToSubmission={() => setIsSubOpen(true)} />
          {isDecisionLog ? (
            <DecisionLogEditor content={draftContent} currentAuthor={meName} canEdit={canEdit} onChangeContent={setDraftContent} />
          ) : isPreview ? (
            <div className="hp-doc-fade prose-sm min-h-[320px] rounded-xl border border-border-main bg-bg-secondary/35 p-4 text-sm text-text-main [&_h1]:mb-2 [&_h1]:text-lg [&_h1]:font-bold [&_h2]:mt-4 [&_h2]:mb-1.5 [&_h2]:text-base [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_pre]:my-2 [&_pre]:rounded-lg [&_pre]:bg-bg-primary [&_pre]:p-3" dangerouslySetInnerHTML={{ __html: renderMarkdownHtml(draftContent || "_Empty document_") }} />
          ) : (
            <textarea ref={textareaRef} value={draftContent} readOnly={!canEdit} onChange={(e) => setDraftContent(e.target.value)} rows={16} aria-label={`${selectedDoc.title} Markdown editor`} placeholder={canEdit ? "Write Markdown documentation..." : "Read-only viewer mode"} className="hp-doc-fade w-full rounded-xl border border-border-main bg-input-bg p-4 font-mono text-sm text-text-main focus:outline-none focus:ring-2 focus:ring-accent-primary/40" />
          )}
          <DocLinkedTasks projectId={projectId} doc={selectedDoc} tasks={tasks} canEdit={canEdit} onUpdateLinks={props.onLinkTasks} />
        </section>
      ) : <div className="rounded-2xl border border-dashed border-border-main bg-bg-card p-8 text-center text-sm text-text-secondary">Select or create a document to begin.</div>}
      <DocVersionsDrawer isOpen={isHistoryOpen} docTitle={selectedDoc?.title ?? ""} versions={docVersions} members={members} canEdit={canEdit} onClose={() => setIsHistoryOpen(false)} onRestore={handleRestore} />
      <DocConflictModal isOpen={isConflictOpen} actorName={lastRemoteUpdate?.actorName ?? "Teammate"} localContent={draftContent} remoteContent={lastRemoteUpdate?.doc.content ?? ""} onKeepMine={() => { setIsConflictOpen(false); props.onClearRemoteUpdate(); }} onUseRemote={() => { setDraftContent(lastRemoteUpdate?.doc.content ?? ""); setIsConflictOpen(false); props.onClearRemoteUpdate(); }} onClose={() => setIsConflictOpen(false)} />
      <DocBlueprintCompareModal isOpen={isBlueprintOpen} doc={selectedDoc} blueprintText={blueprintText} canEdit={canEdit} onApply={() => { setDraftContent(blueprintText); setIsBlueprintOpen(false); }} onClose={() => setIsBlueprintOpen(false)} />
      <DocSubmissionModal isOpen={isSubOpen} docTitle={selectedDoc?.title ?? ""} submissionItems={submissionItems} onConfirm={(itemId, ready) => (selectedDoc ? props.onAddToSubmission(selectedDoc.id, itemId, ready) : Promise.resolve())} onClose={() => setIsSubOpen(false)} />
    </div>
  );
}
