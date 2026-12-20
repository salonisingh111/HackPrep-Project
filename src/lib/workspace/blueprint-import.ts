import { computeRoadmapDueDateIso } from "@/lib/blueprint/mappers";
import type { SavedBlueprintRecord } from "@/lib/blueprint/types";
import type { SavedValidationRecord } from "@/lib/project-validator/types";
import type {
  BlueprintSyncDiff,
  WorkspaceDocumentKind,
  WorkspaceTask,
  WorkspaceTaskPriority,
} from "./types";

export const DEFAULT_SUBMISSION_TEMPLATE: {
  group_name: string;
  title: string;
  required: boolean;
  sort: number;
}[] = [
  { group_name: "Code and demo", title: "Repository link", required: true, sort: 1 },
  { group_name: "Code and demo", title: "Demo link or video", required: true, sort: 2 },
  { group_name: "Code and demo", title: "Screenshots", required: true, sort: 3 },
  { group_name: "Documents", title: "README", required: true, sort: 4 },
  { group_name: "Documents", title: "Problem and solution description", required: true, sort: 5 },
  { group_name: "Documents", title: "Architecture overview", required: true, sort: 6 },
  { group_name: "Pitch", title: "Presentation", required: true, sort: 7 },
  { group_name: "Pitch", title: "Demo script", required: false, sort: 8 },
  { group_name: "Team and rules", title: "Team details", required: true, sort: 9 },
];

function inferPriority(phaseName: string): WorkspaceTaskPriority {
  const lower = phaseName.toLowerCase();
  if (lower.includes("setup") || lower.includes("core") || lower.includes("backend") || lower.includes("auth")) {
    return "high";
  }
  if (lower.includes("polish") || lower.includes("demo") || lower.includes("doc")) {
    return "low";
  }
  return "medium";
}

function makeBlueprintRef(phaseIdx: number, taskId: string): string {
  return `roadmap:p${phaseIdx + 1}:${taskId}`;
}

export function extractBlueprintDocMap(blueprint: SavedBlueprintRecord): {
  documents: { kind: WorkspaceDocumentKind; title: string; content: string; source_blueprint_section: string }[];
  bySection: Record<string, string>;
} {
  const { projectContext, sections } = blueprint;
  const featuresList =
    projectContext.mainFeatures.length > 0
      ? projectContext.mainFeatures.map((f) => `- ${f}`).join("\n")
      : sections.summary.mvp_scope;

  const archSummary = [
    ...sections.architecture.nodes.map((n) => `- **${n.label}** (${n.kind}): ${n.sublabel}`),
    sections.architecture.data_flow_steps.length > 0 ? "\n## Data Flow\n" : "",
    ...sections.architecture.data_flow_steps.map((step, idx) => `${idx + 1}. ${step}`),
  ]
    .filter(Boolean)
    .join("\n");

  const teamLines = sections.team.members
    .map((m) => `- **${m.label}** — ${m.role} (${m.task_ids.length} blueprint tasks)`)
    .join("\n");

  const documents: { kind: WorkspaceDocumentKind; title: string; content: string; source_blueprint_section: string }[] = [
    { kind: "problem", title: "Problem Statement", content: `# Problem Statement\n\n${projectContext.problemStatement}\n\n**Target Users:** ${projectContext.targetUsers || "Hackathon users"}`, source_blueprint_section: "context.problemStatement" },
    { kind: "solution", title: "Proposed Solution & MVP Scope", content: `# Proposed Solution\n\n${projectContext.proposedSolution}\n\n## MVP Scope\n\n${sections.summary.mvp_scope}`, source_blueprint_section: "summary.mvp_scope" },
    { kind: "features", title: "Key MVP Features", content: `# Core Features\n\n${featuresList}`, source_blueprint_section: "context.mainFeatures" },
    { kind: "architecture", title: "System Architecture", content: `# Architecture Overview\n\n${archSummary}`, source_blueprint_section: "architecture" },
    { kind: "team_responsibilities", title: "Team Responsibilities", content: `# Team Responsibilities\n\n${teamLines || "Solo builder execution plan."}`, source_blueprint_section: "team" },
  ];

  const bySection: Record<string, string> = {};
  for (const doc of documents) bySection[doc.source_blueprint_section] = doc.content;
  return { documents, bySection };
}

export function buildBlueprintImportPayloads(
  blueprint: SavedBlueprintRecord,
  validation: SavedValidationRecord | null,
  roleAssignments: Record<string, string | null>
) {
  const { sections } = blueprint;
  const unit = sections.roadmap.unit;

  const milestones = sections.roadmap.phases.map((phase, idx) => ({
    title: phase.name,
    due_date: computeRoadmapDueDateIso(phase.end, unit)?.slice(0, 10) ?? null,
    phase: phase.name,
    sort: idx + 1,
  }));

  let pos = 1;
  const tasks = sections.roadmap.phases.flatMap((phase, pIdx) => {
    const dueDate = computeRoadmapDueDateIso(phase.end, unit)?.slice(0, 10) ?? null;
    const priority = inferPriority(phase.name);
    return phase.tasks.map((t) => {
      const roleOwner = sections.team.members.find((m) => m.task_ids.includes(t.id));
      const assigneeId = roleOwner ? (roleAssignments[roleOwner.label] ?? null) : null;
      return {
        title: t.title,
        description: roleOwner ? `Blueprint role: ${roleOwner.label} (${roleOwner.role})` : "",
        priority,
        assignee_id: assigneeId || null,
        due_date: dueDate,
        estimate_hours: null,
        phase: phase.name,
        blueprint_ref: makeBlueprintRef(pIdx, t.id),
        position: pos++,
      };
    });
  });

  const { documents } = extractBlueprintDocMap(blueprint);

  const criteriaSet = new Set<string>();
  if (validation?.report.judging_criteria_check.length) {
    for (const jc of validation.report.judging_criteria_check) {
      if (jc.criterion.trim()) criteriaSet.add(jc.criterion.trim());
    }
  } else if (validation?.input.judgingCriteria.trim()) {
    for (const line of validation.input.judgingCriteria.split(/[\n,;]+/)) {
      if (line.trim()) criteriaSet.add(line.trim());
    }
  }

  const judgingCriteria = Array.from(criteriaSet).map((criterion) => ({ criterion }));

  return {
    milestones,
    tasks,
    documents,
    submissionItems: DEFAULT_SUBMISSION_TEMPLATE,
    judgingCriteria,
  };
}

export function computeBlueprintTaskDiff(
  existingTasks: WorkspaceTask[],
  blueprint: SavedBlueprintRecord,
  importedRevision: number | null
): BlueprintSyncDiff | null {
  if (importedRevision !== null && blueprint.revision <= importedRevision) {
    return null;
  }

  const bpTasksMap = new Map<
    string,
    { blueprintRef: string; title: string; phase: string; priority: WorkspaceTaskPriority; dueDate: string | null }
  >();

  blueprint.sections.roadmap.phases.forEach((phase, pIdx) => {
    const dueDate = computeRoadmapDueDateIso(phase.end, blueprint.sections.roadmap.unit)?.slice(0, 10) ?? null;
    const priority = inferPriority(phase.name);
    phase.tasks.forEach((t) => {
      const ref = makeBlueprintRef(pIdx, t.id);
      bpTasksMap.set(ref, { blueprintRef: ref, title: t.title, phase: phase.name, priority, dueDate });
    });
  });

  const existingByRef = new Map<string, WorkspaceTask>();
  for (const task of existingTasks) {
    if (task.source === "blueprint" && task.blueprintRef) {
      existingByRef.set(task.blueprintRef, task);
    }
  }

  const added: BlueprintSyncDiff["added"] = [];
  const updated: BlueprintSyncDiff["updated"] = [];
  const removed: BlueprintSyncDiff["removed"] = [];

  for (const [ref, nextTask] of bpTasksMap.entries()) {
    const prev = existingByRef.get(ref);
    if (!prev) {
      added.push(nextTask);
    } else if (prev.title !== nextTask.title || (prev.phase ?? "") !== nextTask.phase || prev.priority !== nextTask.priority) {
      updated.push({
        taskId: prev.id,
        blueprintRef: ref,
        title: nextTask.title,
        oldTitle: prev.title,
        phase: nextTask.phase,
        priority: nextTask.priority,
        dueDate: nextTask.dueDate,
      });
    }
  }

  for (const [ref, prev] of existingByRef.entries()) {
    if (!bpTasksMap.has(ref)) {
      removed.push({ taskId: prev.id, title: prev.title, phase: prev.phase ?? "" });
    }
  }

  if (added.length === 0 && updated.length === 0 && removed.length === 0) {
    return null;
  }

  return {
    currentRevision: importedRevision,
    latestRevision: blueprint.revision,
    added,
    updated,
    removed,
  };
}
