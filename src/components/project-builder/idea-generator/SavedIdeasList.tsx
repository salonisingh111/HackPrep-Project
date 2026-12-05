"use client";

import { Eye, FolderOpen, Layers, Pencil, ScanSearch, Trash2 } from "lucide-react";
import type { SavedIdeaRecord } from "@/lib/project-builder/idea-types";
import { Button } from "@/components/ui/button";

interface SavedIdeasListProps {
  ideas: SavedIdeaRecord[];
  deletingId: string | null;
  onView: (idea: SavedIdeaRecord) => void;
  onEdit: (idea: SavedIdeaRecord) => void;
  onDelete: (id: string) => void;
  onAnalyze: (idea: SavedIdeaRecord) => void;
  onBlueprint: (idea: SavedIdeaRecord) => void;
}

export function SavedIdeasList({
  ideas,
  deletingId,
  onView,
  onEdit,
  onDelete,
  onAnalyze,
  onBlueprint,
}: SavedIdeasListProps) {
  return (
    <section aria-labelledby="saved-ideas-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="saved-ideas-heading" className="text-2xl font-bold text-[#F4F5F2]">
            Your Saved Ideas
          </h2>
          <p className="text-sm text-[#A5B0AA]">
            Saved project ideas ready to open, edit, analyze, or turn into blueprints.
          </p>
        </div>
        <span className="text-sm font-medium text-[#9BEBC7]">{ideas.length} saved</span>
      </div>

      {ideas.length === 0 ? (
        <div className="flex items-start gap-4 rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/85 p-6">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#62E6AE]/25 bg-[#050B09] text-[#62E6AE]">
            <FolderOpen className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-[#F4F5F2]">No saved ideas yet</h3>
            <p className="mt-1 text-sm text-[#A5B0AA]">
              Generate ideas above and click Save Idea to store any concept here.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {ideas.map((idea) => (
            <article
              key={idea.id}
              className="flex flex-col justify-between rounded-2xl border border-[#9BEBC7]/18 bg-[#101B16]/90 p-6 backdrop-blur-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-xl font-bold text-[#F4F5F2]">{idea.title}</h3>
                    <p className="text-sm text-[#9BEBC7]">{idea.tagline}</p>
                  </div>
                  <span className="rounded-full border border-[#62E6AE]/25 bg-[#050B09] px-3 py-1 text-xs font-semibold text-[#62E6AE]">
                    {idea.difficulty}
                  </span>
                </div>
                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#A5B0AA]">
                  {idea.problemStatement}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-[#9BEBC7]/10 pt-4">
                <Button type="button" variant="secondary" size="sm" onClick={() => onView(idea)}>
                  <Eye className="h-3.5 w-3.5" />
                  Open
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => onEdit(idea)}>
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onAnalyze(idea)}
                >
                  <ScanSearch className="h-3.5 w-3.5 text-[#62E6AE]" />
                  Analyze
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onBlueprint(idea)}
                >
                  <Layers className="h-3.5 w-3.5 text-[#62E6AE]" />
                  Blueprint
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={deletingId === idea.id}
                  onClick={() => onDelete(idea.id)}
                  className="text-rose-300 hover:text-rose-200"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deletingId === idea.id ? "Deleting..." : "Delete"}
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
