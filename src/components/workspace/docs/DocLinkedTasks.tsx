"use client";

import * as React from "react";
import Link from "next/link";
import { Link2, X } from "lucide-react";
import type { WorkspaceDocument, WorkspaceTask } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";

interface DocLinkedTasksProps {
  projectId: string;
  doc: WorkspaceDocument;
  tasks: WorkspaceTask[];
  canEdit: boolean;
  onUpdateLinks: (docId: string, linkedTaskIds: string[]) => Promise<void>;
}

export function DocLinkedTasks({ projectId, doc, tasks, canEdit, onUpdateLinks }: DocLinkedTasksProps) {
  const [selectedTaskId, setSelectedTaskId] = React.useState("");
  const keyword = doc.title.toLowerCase().split(" ")[0] ?? "";

  const related = tasks.filter(
    (t) =>
      doc.linkedTaskIds.includes(t.id) ||
      (keyword.length >= 4 &&
        (t.title.toLowerCase().includes(keyword) || t.description.toLowerCase().includes(keyword)))
  );
  const availableToLink = tasks.filter((t) => !doc.linkedTaskIds.includes(t.id));

  const addLink = async () => {
    if (!selectedTaskId) return;
    await onUpdateLinks(doc.id, [...doc.linkedTaskIds, selectedTaskId]);
    setSelectedTaskId("");
  };

  const removeLink = async (taskId: string) => {
    await onUpdateLinks(doc.id, doc.linkedTaskIds.filter((id) => id !== taskId));
  };

  return (
    <section className="space-y-3 border-t border-border-main pt-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 font-bold text-text-main">
          <Link2 className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
          Linked &amp; Mentioned Tasks ({related.length})
        </h3>

        {canEdit && availableToLink.length > 0 && (
          <div className="flex items-center gap-1.5">
            <select aria-label="Link a task" value={selectedTaskId} onChange={(e) => setSelectedTaskId(e.target.value)} className="min-h-[34px] max-w-[200px] rounded-lg border border-border-main bg-input-bg px-2 text-text-main">
              <option value="">Link a task...</option>
              {availableToLink.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
            <Button type="button" size="sm" variant="secondary" disabled={!selectedTaskId} onClick={() => void addLink()}>Link</Button>
          </div>
        )}
      </div>

      {related.length === 0 ? (
        <p className="text-text-muted">No linked tasks yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {related.map((t) => {
            const isExplicit = doc.linkedTaskIds.includes(t.id);
            return (
              <span key={t.id} className="inline-flex items-center gap-1.5 rounded-full border border-border-main bg-bg-secondary px-3 py-1">
                <Link href={`/workspace/${encodeURIComponent(projectId)}/board?task=${encodeURIComponent(t.id)}`} className="font-medium text-text-main hover:text-accent-primary hover:underline">
                  {t.title}
                </Link>
                {canEdit && isExplicit && (
                  <button type="button" aria-label={`Unlink ${t.title}`} onClick={() => void removeLink(t.id)} className="text-text-muted hover:text-danger-text">
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </span>
            );
          })}
        </div>
      )}
    </section>
  );
}
