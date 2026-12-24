import type {
  WorkspaceActivityEvent,
  WorkspaceCheckin,
  WorkspaceDocument,
  WorkspaceDocumentKind,
  WorkspaceDocumentVersion,
  WorkspaceJudgingCriterion,
  WorkspaceMember,
  WorkspaceMilestone,
  WorkspaceProjectStatus,
  WorkspaceProjectSummary,
  WorkspaceSubmissionItem,
  WorkspaceTask,
  WorkspaceTaskComment,
  WorkspaceTaskCounts,
  WorkspaceTaskPriority,
  WorkspaceTaskStatus,
  WorkspaceTaskSubtask,
} from "./types";

export function emptyTaskCounts(): WorkspaceTaskCounts {
  return { total: 0, todo: 0, inProgress: 0, done: 0, blocked: 0, missingEstimateCount: 0 };
}

export function mapTaskRow(r: Record<string, unknown>): WorkspaceTask {
  const rawStatus = String(r.status ?? "todo");
  const status: WorkspaceTaskStatus =
    rawStatus === "in_progress" || rawStatus === "done" ? rawStatus : "todo";
  const rawPriority = String(r.priority ?? "medium");
  const priority: WorkspaceTaskPriority =
    rawPriority === "low" || rawPriority === "high" ? rawPriority : "medium";
  const rawSource = String(r.source ?? "manual");

  return {
    id: String(r.id),
    projectId: String(r.project_id),
    title: String(r.title ?? ""),
    description: String(r.description ?? ""),
    status,
    priority,
    assigneeId: r.assignee_id ? String(r.assignee_id) : null,
    dueDate: r.due_date ? String(r.due_date) : null,
    estimateHours: typeof r.estimate_hours === "number" ? r.estimate_hours : r.estimate_hours ? Number(r.estimate_hours) : null,
    labels: Array.isArray(r.labels) ? r.labels.map(String) : [],
    isBlocked: Boolean(r.is_blocked),
    blockedReason: r.blocked_reason ? String(r.blocked_reason) : null,
    phase: r.phase ? String(r.phase) : null,
    source: rawSource === "blueprint" ? "blueprint" : "manual",
    blueprintRef: r.blueprint_ref ? String(r.blueprint_ref) : null,
    position: typeof r.position === "number" ? r.position : Number(r.position ?? 0),
    createdBy: String(r.created_by ?? ""),
    updatedBy: r.updated_by ? String(r.updated_by) : null,
    createdAt: String(r.created_at ?? ""),
    updatedAt: String(r.updated_at ?? ""),
    completedAt: r.completed_at ? String(r.completed_at) : null,
  };
}

export function mapSubtaskRow(r: Record<string, unknown>): WorkspaceTaskSubtask {
  return {
    id: String(r.id),
    taskId: String(r.task_id),
    projectId: String(r.project_id),
    title: String(r.title ?? ""),
    done: Boolean(r.done),
    position: typeof r.position === "number" ? r.position : Number(r.position ?? 0),
  };
}

export function mapCommentRow(r: Record<string, unknown>): WorkspaceTaskComment {
  return {
    id: String(r.id),
    taskId: String(r.task_id),
    projectId: String(r.project_id),
    authorId: String(r.author_id ?? ""),
    body: String(r.body ?? ""),
    createdAt: String(r.created_at ?? ""),
  };
}

export function mapMilestoneRow(r: Record<string, unknown>): WorkspaceMilestone {
  return {
    id: String(r.id),
    projectId: String(r.project_id),
    title: String(r.title ?? ""),
    dueDate: r.due_date ? String(r.due_date) : null,
    phase: r.phase ? String(r.phase) : null,
    sort: typeof r.sort === "number" ? r.sort : Number(r.sort ?? 0),
    isCompleted: Boolean(r.is_completed),
    createdAt: String(r.created_at ?? ""),
  };
}

export function mapDocumentRow(r: Record<string, unknown>): WorkspaceDocument {
  return {
    id: String(r.id),
    projectId: String(r.project_id),
    kind: String(r.kind ?? "custom") as WorkspaceDocumentKind,
    title: String(r.title ?? ""),
    content: String(r.content ?? ""),
    sourceBlueprintSection: r.source_blueprint_section ? String(r.source_blueprint_section) : null,
    linkedTaskIds: Array.isArray(r.linked_task_ids) ? r.linked_task_ids.map(String) : [],
    updatedBy: String(r.updated_by ?? ""),
    updatedAt: String(r.updated_at ?? ""),
  };
}

export function mapDocumentVersionRow(r: Record<string, unknown>): WorkspaceDocumentVersion {
  return {
    id: String(r.id),
    documentId: String(r.document_id),
    projectId: String(r.project_id),
    content: String(r.content ?? ""),
    savedBy: String(r.saved_by ?? ""),
    savedAt: String(r.saved_at ?? ""),
  };
}

export function mapCheckinRow(r: Record<string, unknown>): WorkspaceCheckin {
  const createdAt = String(r.created_at ?? "");
  return {
    id: String(r.id),
    projectId: String(r.project_id),
    userId: String(r.user_id ?? ""),
    checkinDate: String(r.checkin_date ?? createdAt.slice(0, 10)),
    did: String(r.did ?? ""),
    next: String(r.next ?? ""),
    blockers: r.blockers ? String(r.blockers) : null,
    createdAt,
    updatedAt: String(r.updated_at ?? createdAt),
  };
}

export function mapActivityRow(r: Record<string, unknown>): WorkspaceActivityEvent {
  return {
    id: String(r.id),
    projectId: String(r.project_id),
    actorId: String(r.actor_id ?? ""),
    type: String(r.type ?? ""),
    entityType: String(r.entity_type ?? ""),
    entityId: r.entity_id ? String(r.entity_id) : null,
    summary: String(r.summary ?? ""),
    createdAt: String(r.created_at ?? ""),
  };
}

export function mapSubmissionItemRow(r: Record<string, unknown>): WorkspaceSubmissionItem {
  const title = String(r.title ?? "");
  const inferredLink = /repository|demo link|video/i.test(title);
  return {
    id: String(r.id),
    projectId: String(r.project_id),
    groupName: String(r.group_name ?? "Code and demo"),
    title,
    required: r.required !== false,
    requiresLink: Boolean(r.requires_link) || inferredLink,
    status: r.status === "ready" ? "ready" : "open",
    ownerId: r.owner_id ? String(r.owner_id) : null,
    link: r.link ? String(r.link) : null,
    note: String(r.note ?? ""),
    linkedDocId: r.linked_doc_id ? String(r.linked_doc_id) : null,
    source: r.source ? String(r.source) : null,
    sort: typeof r.sort === "number" ? r.sort : Number(r.sort ?? 0),
  };
}

export function mapJudgingRow(r: Record<string, unknown>): WorkspaceJudgingCriterion {
  return {
    id: String(r.id),
    projectId: String(r.project_id),
    criterion: String(r.criterion ?? ""),
    submissionItemId: r.submission_item_id ? String(r.submission_item_id) : null,
    linkedDocId: r.linked_doc_id ? String(r.linked_doc_id) : null,
  };
}

export function mapProjectRow(
  r: Record<string, unknown>,
  counts: WorkspaceTaskCounts,
  members: WorkspaceMember[],
  latestBlueprintRevision: number | null,
  extra?: { overdueCount?: number; nextMilestone?: { title: string; dueDate: string | null } | null }
): WorkspaceProjectSummary {
  const rawStatus = String(r.status ?? "active");
  const status: WorkspaceProjectStatus =
    rawStatus === "submitted" || rawStatus === "archived" ? rawStatus : "active";

  return {
    id: String(r.id),
    teamId: r.team_id ? String(r.team_id) : null,
    ownerId: String(r.owner_id ?? ""),
    centralProjectId: r.central_project_id ? String(r.central_project_id) : null,
    blueprintId: r.blueprint_id ? String(r.blueprint_id) : null,
    blueprintRevision: typeof r.blueprint_revision === "number" ? r.blueprint_revision : null,
    latestBlueprintRevision,
    validationId: r.validation_id ? String(r.validation_id) : null,
    name: String(r.name ?? ""),
    hackathonName: r.hackathon_name ? String(r.hackathon_name) : null,
    submissionDeadline: r.submission_deadline ? String(r.submission_deadline) : null,
    timezone: String(r.timezone ?? "UTC"),
    status,
    submittedAt: r.submitted_at ? String(r.submitted_at) : null,
    createdAt: String(r.created_at ?? ""),
    updatedAt: String(r.updated_at ?? ""),
    counts,
    overdueCount: extra?.overdueCount ?? 0,
    nextMilestone: extra?.nextMilestone ?? null,
    members,
  };
}
