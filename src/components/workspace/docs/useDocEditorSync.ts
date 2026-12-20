"use client";

import * as React from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { WorkspaceDocument, WorkspaceMember } from "@/lib/workspace/types";
import type { DocSaveState } from "./DocsToolbar";

export function useDocEditorSync(args: {
  projectId: string;
  currentUserId: string;
  members: WorkspaceMember[];
  selectedDoc: WorkspaceDocument | null;
  draftContent: string;
  isDirty: boolean;
  canEdit: boolean;
  onSaveDoc: (input: { id: string; content: string; forceVersion?: boolean; isRestore?: boolean }) => Promise<WorkspaceDocument | null>;
  onSavedClean: (saved: WorkspaceDocument) => void;
}) {
  const { projectId, currentUserId, members, selectedDoc, draftContent, isDirty, canEdit, onSaveDoc, onSavedClean } = args;
  const [saveState, setSaveState] = React.useState<DocSaveState>("idle");
  const [savedAtLabel, setSavedAtLabel] = React.useState("");
  const [editingPeers, setEditingPeers] = React.useState<string[]>([]);
  const retryTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const meName = members.find((m) => m.userId === currentUserId)?.fullName ?? "Teammate";

  // Supabase Realtime Presence for "X is also editing"
  React.useEffect(() => {
    const sb = createSupabaseBrowserClient();
    if (!sb || !selectedDoc) return;
    const ch = sb.channel(`doc-presence-${projectId}-${selectedDoc.id}`, {
      config: { presence: { key: currentUserId } },
    });

    ch.on("presence", { event: "sync" }, () => {
      const state = ch.presenceState<{ userId?: string; name?: string }>();
      const others: string[] = [];
      for (const [uid, metas] of Object.entries(state)) {
        if (uid !== currentUserId && metas[0]?.name) others.push(metas[0].name);
      }
      setEditingPeers(others);
    }).subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await ch.track({ userId: currentUserId, name: meName });
      }
    });

    return () => {
      setEditingPeers([]);
      void sb.removeChannel(ch);
    };
  }, [projectId, selectedDoc?.id, currentUserId, meName]);

  const performSave = React.useCallback(async (forceVersion: boolean, isRestore = false) => {
    if (!selectedDoc || !canEdit) return;
    if (retryTimerRef.current) { clearTimeout(retryTimerRef.current); retryTimerRef.current = null; }
    setSaveState("saving");
    const saved = await onSaveDoc({ id: selectedDoc.id, content: draftContent, forceVersion, isRestore });
    if (saved) {
      setSaveState("saved");
      setSavedAtLabel(new Date(saved.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      onSavedClean(saved);
    } else {
      setSaveState("failed");
      retryTimerRef.current = setTimeout(() => { void performSave(forceVersion, isRestore); }, 4000);
    }
  }, [selectedDoc, canEdit, draftContent, onSaveDoc, onSavedClean]);

  // 2-second debounced autosave when draft is dirty
  React.useEffect(() => {
    if (!isDirty || !selectedDoc || !canEdit) return;
    const t = setTimeout(() => { void performSave(false); }, 2000);
    return () => clearTimeout(t);
  }, [isDirty, selectedDoc?.id, draftContent, canEdit, performSave]);

  React.useEffect(() => () => { if (retryTimerRef.current) clearTimeout(retryTimerRef.current); }, []);

  return { saveState, savedAtLabel, editingPeers, performSave };
}
