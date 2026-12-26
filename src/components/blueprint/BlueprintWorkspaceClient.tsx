"use client";

import { useRouter } from "next/navigation";
import type { SavedBlueprintRecord } from "@/lib/blueprint/types";
import { ValidatorToast } from "@/components/project-validator/ValidatorToast";
import { ApisSection } from "./ApisSection";
import { ArchitectureSection } from "./ArchitectureSection";
import { BlueprintActionBar } from "./BlueprintActionBar";
import { BlueprintContextDrawer } from "./BlueprintContextDrawer";
import { BlueprintErrorBoundary } from "./BlueprintErrorBoundary";
import { BlueprintSectionIndex } from "./BlueprintSectionIndex";
import { BlueprintWaveBackdrop } from "./BlueprintWaveBackdrop";
import { BlueprintWorkspaceHeader } from "./BlueprintWorkspaceHeader";
import { DatabaseSection } from "./DatabaseSection";
import { RoadmapSection } from "./RoadmapSection";
import { SectionRegenerateModal } from "./SectionRegenerateModal";
import { StackSection } from "./StackSection";
import { StructureSection } from "./StructureSection";
import { SummarySection } from "./SummarySection";
import { TeamSection } from "./TeamSection";
import { useBlueprintWorkspace } from "./useBlueprintWorkspace";

export function BlueprintWorkspaceClient({
  initialRecord,
  initialSavedCount = 0,
}: {
  initialRecord: SavedBlueprintRecord;
  initialSavedCount?: number;
}) {
  const router = useRouter();
  const ws = useBlueprintWorkspace(initialRecord);

  return (
    <BlueprintErrorBoundary fallbackTitle="Unable to display this Technical Blueprint">
    <div className="relative min-h-[calc(100vh-8rem)] pb-12">
      <BlueprintWaveBackdrop />
      <div className="relative z-10 mx-auto max-w-[1160px] space-y-6">
        <BlueprintWorkspaceHeader
          context={ws.context} status={ws.status} hasUnsaved={ws.hasUnsaved}
          latestRevision={ws.revision} viewedRevision={ws.viewedRevision} revisions={ws.revisions}
          savedCount={initialSavedCount} isSaving={ws.isSaving}
          onSave={ws.saveBlueprint} onSelectRevision={ws.setViewedRevision} onEditContext={() => ws.setIsContextOpen(true)}
        />

        {ws.errorMsg && (
          <div role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-xs text-danger-text">
            {ws.errorMsg}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <BlueprintSectionIndex
            sectionStatus={ws.sectionStatus}
            outdatedSections={ws.outdatedSections}
            hasUnverifiedApis={ws.hasUnverifiedApis}
            isSummaryUnlocked={ws.isSummaryUnlocked}
          />

          <div className="min-w-0 space-y-6">
            <StackSection
              items={ws.sections.stack} status={ws.sectionStatus.stack}
              isOutdated={ws.outdatedSections.includes("stack")} isRegenerating={ws.regeneratingKey === "stack"}
              isHighlighted={ws.highlightedKey === "stack"} isReadOnly={ws.isReadOnly}
              onMarkReviewed={() => ws.markReviewed("stack")}
              onUpdateItems={(v) => ws.updateSectionData("stack", v)}
              onRegenerate={() => ws.setRegenModalKey("stack")}
            />
            <ArchitectureSection
              architecture={ws.sections.architecture} status={ws.sectionStatus.architecture}
              isOutdated={ws.outdatedSections.includes("architecture")} isRegenerating={ws.regeneratingKey === "architecture"}
              isHighlighted={ws.highlightedKey === "architecture"} isReadOnly={ws.isReadOnly}
              onMarkReviewed={() => ws.markReviewed("architecture")}
              onUpdateArchitecture={(v) => ws.updateSectionData("architecture", v)}
              onRegenerate={() => ws.setRegenModalKey("architecture")}
            />
            <DatabaseSection
              projectName={ws.context.projectName} database={ws.sections.database} status={ws.sectionStatus.database}
              isOutdated={ws.outdatedSections.includes("database")} isRegenerating={ws.regeneratingKey === "database"}
              isHighlighted={ws.highlightedKey === "database"} isReadOnly={ws.isReadOnly}
              onMarkReviewed={() => ws.markReviewed("database")}
              onUpdateDatabase={(v) => ws.updateSectionData("database", v)}
              onRegenerate={() => ws.setRegenModalKey("database")} onNotify={ws.notify}
            />
            <ApisSection
              apis={ws.sections.apis} status={ws.sectionStatus.apis}
              isOutdated={ws.outdatedSections.includes("apis")} isRegenerating={ws.regeneratingKey === "apis"}
              isHighlighted={ws.highlightedKey === "apis"} isReadOnly={ws.isReadOnly}
              onMarkReviewed={() => ws.markReviewed("apis")}
              onUpdateApis={(v) => ws.updateSectionData("apis", v)}
              onRegenerate={() => ws.setRegenModalKey("apis")}
            />
            <RoadmapSection
              roadmap={ws.sections.roadmap} status={ws.sectionStatus.roadmap}
              isOutdated={ws.outdatedSections.includes("roadmap")} isRegenerating={ws.regeneratingKey === "roadmap"}
              isHighlighted={ws.highlightedKey === "roadmap"} isReadOnly={ws.isReadOnly}
              onMarkReviewed={() => ws.markReviewed("roadmap")}
              onRegenerate={() => ws.setRegenModalKey("roadmap")}
            />
            <TeamSection
              team={ws.sections.team} roadmap={ws.sections.roadmap} status={ws.sectionStatus.team}
              isOutdated={ws.outdatedSections.includes("team")} isRegenerating={ws.regeneratingKey === "team"}
              isHighlighted={ws.highlightedKey === "team"} isReadOnly={ws.isReadOnly}
              onMarkReviewed={() => ws.markReviewed("team")}
              onUpdateTeam={(v) => ws.updateSectionData("team", v)}
              onOpenContextForSkills={() => ws.setIsContextOpen(true)}
              onRegenerate={() => ws.setRegenModalKey("team")}
            />
            <StructureSection
              structure={ws.sections.structure} status={ws.sectionStatus.structure}
              isOutdated={ws.outdatedSections.includes("structure")} isRegenerating={ws.regeneratingKey === "structure"}
              isHighlighted={ws.highlightedKey === "structure"} isReadOnly={ws.isReadOnly}
              onMarkReviewed={() => ws.markReviewed("structure")}
              onUpdateStructure={(v) => ws.updateSectionData("structure", v)}
              onRegenerate={() => ws.setRegenModalKey("structure")}
            />
            <SummarySection
              summary={ws.sections.summary} status={ws.sectionStatus.summary}
              isUnlocked={ws.isSummaryUnlocked} isReadOnly={ws.isReadOnly}
              onMarkReviewed={() => ws.markReviewed("summary")}
            />
          </div>
        </div>

        <BlueprintActionBar
          blueprintId={ws.id} status={ws.status} hasUnsaved={ws.hasUnsaved} savedAt={ws.savedAt}
          isSaving={ws.isSaving} isReadOnly={ws.isReadOnly} canUndoRegen={ws.canUndoRegen}
          isSummaryUnlocked={ws.isSummaryUnlocked} isPulsing={ws.isSummaryUnlocked && ws.status !== "approved"}
          onSave={ws.saveBlueprint} onExportPdf={ws.exportPdf} onUndoRegen={ws.undoLastRegen}
          onSendApprovedChanges={() => router.push(`/project-builder/blueprint/${encodeURIComponent(ws.id)}/handoff`)}
        />
      </div>

      <BlueprintContextDrawer
        isOpen={ws.isContextOpen} context={ws.context} isBusy={ws.isContextBusy}
        onSaveOnly={ws.saveContextOnly} onSaveAndRegenerateAll={ws.saveAndRegenerateAll}
        onClose={() => ws.setIsContextOpen(false)}
      />
      <SectionRegenerateModal
        sectionKey={ws.regenModalKey} isBusy={Boolean(ws.regeneratingKey)}
        onConfirm={(note) => { if (ws.regenModalKey) void ws.runRegenerateSection(ws.regenModalKey, note); }}
        onClose={() => ws.setRegenModalKey(null)}
      />
      <ValidatorToast message={ws.toastMsg} />
    </div>
    </BlueprintErrorBoundary>
  );
}
