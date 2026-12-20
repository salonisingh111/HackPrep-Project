"use client";

import * as React from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { mapActivityRow, mapCheckinRow, mapCommentRow, mapDocumentRow, mapDocumentVersionRow, mapJudgingRow, mapMilestoneRow, mapSubmissionItemRow, mapSubtaskRow, mapTaskRow } from "@/lib/workspace/mappers";
import type {
  WorkspaceActivityEvent,
  WorkspaceCheckin,
  WorkspaceDocument,
  WorkspaceDocumentKind,
  WorkspaceDocumentVersion,
  WorkspaceJudgingCriterion,
  WorkspaceMemberAvailability,
  WorkspaceMilestone,
  WorkspaceProjectFullData,
  WorkspaceProjectStatus,
  WorkspaceSubmissionItem,
  WorkspaceTask,
  WorkspaceTaskComment,
  WorkspaceTaskPriority,
  WorkspaceTaskStatus,
  WorkspaceTaskSubtask,
} from "@/lib/workspace/types";

export function useWorkspaceProjectState(
  initial: WorkspaceProjectFullData,
  currentUserId: string,
  onRefresh: () => void
) {
  const projectId = initial.project.id;
  const [tasks, setTasks] = React.useState<WorkspaceTask[]>(initial.tasks);
  const [subtasks, setSubtasks] = React.useState<WorkspaceTaskSubtask[]>(initial.subtasks);
  const [comments, setComments] = React.useState<WorkspaceTaskComment[]>(initial.comments);
  const [milestones, setMilestones] = React.useState<WorkspaceMilestone[]>(initial.milestones);
  const [documents, setDocuments] = React.useState<WorkspaceDocument[]>(initial.documents);
  const [documentVersions, setDocumentVersions] = React.useState<WorkspaceDocumentVersion[]>(initial.documentVersions);
  const [lastRemoteDocUpdate, setLastRemoteDocUpdate] = React.useState<{ doc: WorkspaceDocument; actorName: string } | null>(null);
  const [checkins, setCheckins] = React.useState<WorkspaceCheckin[]>(initial.checkins);
  const [activities, setActivities] = React.useState<WorkspaceActivityEvent[]>(initial.activities);
  const [submissionItems, setSubmissionItems] = React.useState<WorkspaceSubmissionItem[]>(initial.submissionItems);
  const [judgingCriteria, setJudgingCriteria] = React.useState<WorkspaceJudgingCriterion[]>(initial.judgingCriteria);
  const [projectStatus, setProjectStatus] = React.useState<WorkspaceProjectStatus>(initial.project.status);
  const [submittedAt, setSubmittedAt] = React.useState<string | null>(initial.project.submittedAt);
  const [memberAvailability, setMemberAvailability] = React.useState<WorkspaceMemberAvailability[]>(initial.memberAvailability);
  const [isOffline, setIsOffline] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [toastMsg, setToastMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    setTasks(initial.tasks);
    setSubtasks(initial.subtasks);
    setComments(initial.comments);
    setMilestones(initial.milestones);
    setDocuments(initial.documents);
    setDocumentVersions(initial.documentVersions);
    setCheckins(initial.checkins);
    setActivities(initial.activities);
    setSubmissionItems(initial.submissionItems);
    setJudgingCriteria(initial.judgingCriteria);
    setProjectStatus(initial.project.status);
    setSubmittedAt(initial.project.submittedAt);
    setMemberAvailability(initial.memberAvailability);
  }, [initial]);

  React.useEffect(() => {
    setIsOffline(!navigator.onLine);
    const goOff = () => setIsOffline(true);
    const goOn = () => setIsOffline(false);
    window.addEventListener("offline", goOff);
    window.addEventListener("online", goOn);
    return () => { window.removeEventListener("offline", goOff); window.removeEventListener("online", goOn); };
  }, []);

  const showToast = React.useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  React.useEffect(() => {
    const sb = createSupabaseBrowserClient();
    if (!sb) return;
    const channel = sb
      .channel(`workspace-${projectId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "workspace_tasks", filter: `project_id=eq.${projectId}` }, (payload) => {
        if (payload.eventType === "DELETE") {
          const oldId = String((payload.old as { id?: string }).id ?? "");
          setTasks((prev) => prev.filter((t) => t.id !== oldId));
        } else if (payload.new) {
          const mapped = mapTaskRow(payload.new as Record<string, unknown>);
          setTasks((prev) => (prev.some((t) => t.id === mapped.id) ? prev.map((t) => (t.id === mapped.id ? mapped : t)) : [...prev, mapped]));
          if (payload.eventType === "UPDATE" && mapped.updatedBy && mapped.updatedBy !== currentUserId) {
            const actor = initial.members.find((m) => m.userId === mapped.updatedBy)?.fullName ?? "Teammate";
            showToast(`Updated by ${actor}`);
          }
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "task_subtasks", filter: `project_id=eq.${projectId}` }, (payload) => {
        if (payload.eventType === "DELETE") {
          const oldId = String((payload.old as { id?: string }).id ?? "");
          setSubtasks((prev) => prev.filter((s) => s.id !== oldId));
        } else if (payload.new) {
          const mapped = mapSubtaskRow(payload.new as Record<string, unknown>);
          setSubtasks((prev) => (prev.some((s) => s.id === mapped.id) ? prev.map((s) => (s.id === mapped.id ? mapped : s)) : [...prev, mapped]));
        }
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "task_comments", filter: `project_id=eq.${projectId}` }, (payload) => {
        if (payload.new) {
          const mapped = mapCommentRow(payload.new as Record<string, unknown>);
          setComments((prev) => (prev.some((c) => c.id === mapped.id) ? prev : [...prev, mapped]));
        }
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "activity_events", filter: `project_id=eq.${projectId}` }, (payload) => {
        if (payload.new) {
          const mapped = mapActivityRow(payload.new as Record<string, unknown>);
          setActivities((prev) => (prev.some((a) => a.id === mapped.id) ? prev : [mapped, ...prev].slice(0, 80)));
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "checkins", filter: `project_id=eq.${projectId}` }, (payload) => {
        if (payload.new) {
          const mapped = mapCheckinRow(payload.new as Record<string, unknown>);
          setCheckins((prev) => (prev.some((c) => c.id === mapped.id) ? prev.map((c) => (c.id === mapped.id ? mapped : c)) : [mapped, ...prev]));
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "workspace_member_availability", filter: `project_id=eq.${projectId}` }, (payload) => {
        if (payload.new) {
          const r = payload.new as Record<string, unknown>;
          const mapped: WorkspaceMemberAvailability = {
            projectId: String(r.project_id),
            userId: String(r.user_id),
            hoursAvailable: Number(r.hours_available ?? 0),
            projectFocus: String(r.project_focus ?? ""),
            updatedAt: String(r.updated_at ?? ""),
          };
          setMemberAvailability((prev) => (prev.some((a) => a.userId === mapped.userId) ? prev.map((a) => (a.userId === mapped.userId ? mapped : a)) : [...prev, mapped]));
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "workspace_milestones", filter: `project_id=eq.${projectId}` }, (payload) => {
        if (payload.eventType === "DELETE") {
          const oldId = String((payload.old as { id?: string }).id ?? "");
          setMilestones((prev) => prev.filter((m) => m.id !== oldId));
        } else if (payload.new) {
          const mapped = mapMilestoneRow(payload.new as Record<string, unknown>);
          setMilestones((prev) => (prev.some((m) => m.id === mapped.id) ? prev.map((m) => (m.id === mapped.id ? mapped : m)) : [...prev, mapped]));
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "documents", filter: `project_id=eq.${projectId}` }, (payload) => {
        if (payload.new) {
          const mapped = mapDocumentRow(payload.new as Record<string, unknown>);
          setDocuments((prev) => (prev.some((d) => d.id === mapped.id) ? prev.map((d) => (d.id === mapped.id ? mapped : d)) : [mapped, ...prev]));
          if (payload.eventType === "UPDATE" && mapped.updatedBy && mapped.updatedBy !== currentUserId) {
            const actorName = initial.members.find((m) => m.userId === mapped.updatedBy)?.fullName ?? "Teammate";
            setLastRemoteDocUpdate({ doc: mapped, actorName });
          }
        }
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "document_versions", filter: `project_id=eq.${projectId}` }, (payload) => {
        if (payload.new) {
          const mapped = mapDocumentVersionRow(payload.new as Record<string, unknown>);
          setDocumentVersions((prev) => (prev.some((v) => v.id === mapped.id) ? prev : [mapped, ...prev]));
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "submission_items", filter: `project_id=eq.${projectId}` }, (payload) => {
        if (payload.eventType === "DELETE") {
          const oldId = String((payload.old as { id?: string }).id ?? "");
          setSubmissionItems((prev) => prev.filter((s) => s.id !== oldId));
        } else if (payload.new) {
          const mapped = mapSubmissionItemRow(payload.new as Record<string, unknown>);
          setSubmissionItems((prev) => (prev.some((s) => s.id === mapped.id) ? prev.map((s) => (s.id === mapped.id ? mapped : s)) : [...prev, mapped]));
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "judging_criteria", filter: `project_id=eq.${projectId}` }, (payload) => {
        if (payload.new) {
          const mapped = mapJudgingRow(payload.new as Record<string, unknown>);
          setJudgingCriteria((prev) => (prev.some((j) => j.id === mapped.id) ? prev.map((j) => (j.id === mapped.id ? mapped : j)) : [...prev, mapped]));
        }
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "workspace_projects", filter: `id=eq.${projectId}` }, (payload) => {
        if (payload.new) {
          const r = payload.new as { status?: string; submitted_at?: string | null };
          if (r.status === "active" || r.status === "submitted" || r.status === "archived") setProjectStatus(r.status);
          setSubmittedAt(r.submitted_at ?? null);
        }
      })
      .subscribe();

    return () => { void sb.removeChannel(channel); };
  }, [projectId, currentUserId, initial.members, showToast]);

  const createTask = async (input: {
    title: string; description?: string; status?: WorkspaceTaskStatus; priority?: WorkspaceTaskPriority;
    assigneeId?: string | null; dueDate?: string | null; estimateHours?: number | null; labels?: string[];
  }) => {
    setErrorMsg(null);
    const colStatus = input.status ?? "todo";
    const colMax = tasks.filter((t) => t.status === colStatus).reduce((m, t) => Math.max(m, t.position), 0);
    const tempId = `temp-${Date.now()}`;
    const optimistic: WorkspaceTask = {
      id: tempId, projectId, title: input.title, description: input.description ?? "", status: colStatus, priority: input.priority ?? "medium",
      assigneeId: input.assigneeId ?? null, dueDate: input.dueDate ?? null, estimateHours: input.estimateHours ?? null, labels: input.labels ?? [],
      isBlocked: false, blockedReason: null, phase: null, source: "manual", blueprintRef: null, position: colMax + 1000,
      createdBy: currentUserId, updatedBy: currentUserId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      completedAt: colStatus === "done" ? new Date().toISOString() : null,
    };
    setTasks((prev) => [...prev, optimistic]);
    try {
      const res = await fetch("/api/workspace/v2/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId, ...input, position: optimistic.position }) });
      const json = (await res.json()) as { data?: { task?: WorkspaceTask; activity?: WorkspaceActivityEvent | null }; error: string | null };
      if (!res.ok || json.error || !json.data?.task) throw new Error(json.error ?? "Failed to create task.");
      setTasks((prev) => prev.map((t) => (t.id === tempId ? json.data!.task! : t)));
      if (json.data.activity) setActivities((prev) => [json.data!.activity!, ...prev]);
      showToast("Task added");
      onRefresh();
    } catch (e) {
      setTasks((prev) => prev.filter((t) => t.id !== tempId));
      setErrorMsg(e instanceof Error ? e.message : "Failed to create task.");
    }
  };

  const updateTask = async (id: string, patch: Partial<WorkspaceTask>): Promise<boolean> => {
    setErrorMsg(null);
    const prevTasks = tasks;
    const nowIso = new Date().toISOString();
    setTasks((cur) => cur.map((t) => (t.id === id ? { ...t, ...patch, ...(patch.status !== undefined ? { completedAt: patch.status === "done" ? (t.completedAt ?? nowIso) : null } : {}) } : t)));
    try {
      const res = await fetch("/api/workspace/v2/tasks", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, projectId, ...patch }) });
      const json = (await res.json()) as { data?: { task?: WorkspaceTask; activity?: WorkspaceActivityEvent | null }; error: string | null };
      if (!res.ok || json.error || !json.data?.task) throw new Error(json.error ?? "Task update failed.");
      setTasks((cur) => cur.map((t) => (t.id === id ? json.data!.task! : t)));
      if (json.data.activity) setActivities((prev) => (prev.some((a) => a.id === json.data!.activity!.id) ? prev : [json.data!.activity!, ...prev]));
      return true;
    } catch (e) {
      setTasks(prevTasks);
      setErrorMsg(e instanceof Error ? e.message : "Failed to update task.");
      return false;
    }
  };

  const deleteTask = async (id: string) => {
    setErrorMsg(null);
    const prevTasks = tasks;
    setTasks((cur) => cur.filter((t) => t.id !== id));
    try {
      const res = await fetch(`/api/workspace/v2/tasks?id=${encodeURIComponent(id)}&projectId=${encodeURIComponent(projectId)}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete task failed.");
      showToast("Task removed");
    } catch (e) { setTasks(prevTasks); setErrorMsg(e instanceof Error ? e.message : "Failed to delete task."); }
  };

  const addSubtask = async (taskId: string, title: string, position: number) => {
    setErrorMsg(null);
    const tempId = `temp-sub-${Date.now()}`;
    setSubtasks((cur) => [...cur, { id: tempId, taskId, projectId, title, done: false, position }]);
    try {
      const res = await fetch("/api/workspace/v2/task-details", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "add_subtask", projectId, taskId, title, position }) });
      const json = (await res.json()) as { data?: { subtask?: WorkspaceTaskSubtask }; error: string | null };
      if (!res.ok || !json.data?.subtask) throw new Error(json.error ?? "Failed.");
      setSubtasks((cur) => cur.map((s) => (s.id === tempId ? json.data!.subtask! : s)));
    } catch (e) { setSubtasks((cur) => cur.filter((s) => s.id !== tempId)); setErrorMsg(e instanceof Error ? e.message : "Subtask error."); }
  };

  const toggleSubtask = async (id: string, done: boolean) => {
    const prev = subtasks;
    setSubtasks((cur) => cur.map((s) => (s.id === id ? { ...s, done } : s)));
    try {
      const res = await fetch("/api/workspace/v2/task-details", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "toggle_subtask", projectId, id, done }) });
      if (!res.ok) throw new Error("Subtask update failed.");
    } catch (e) { setSubtasks(prev); setErrorMsg(e instanceof Error ? e.message : "Subtask error."); }
  };

  const reorderSubtask = async (id: string, position: number) => {
    const prev = subtasks;
    setSubtasks((cur) => cur.map((s) => (s.id === id ? { ...s, position } : s)));
    try {
      const res = await fetch("/api/workspace/v2/task-details", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "reorder_subtask", projectId, id, position }) });
      if (!res.ok) throw new Error("Reorder failed.");
    } catch (e) { setSubtasks(prev); setErrorMsg(e instanceof Error ? e.message : "Reorder error."); }
  };

  const deleteSubtask = async (id: string) => {
    const prev = subtasks;
    setSubtasks((cur) => cur.filter((s) => s.id !== id));
    try {
      const res = await fetch("/api/workspace/v2/task-details", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "delete_subtask", projectId, id }) });
      if (!res.ok) throw new Error("Delete failed.");
    } catch (e) { setSubtasks(prev); setErrorMsg(e instanceof Error ? e.message : "Delete error."); }
  };

  const addComment = async (taskId: string, taskTitle: string, body: string) => {
    setErrorMsg(null);
    const tempId = `temp-c-${Date.now()}`;
    setComments((cur) => [...cur, { id: tempId, taskId, projectId, authorId: currentUserId, body, createdAt: new Date().toISOString() }]);
    try {
      const res = await fetch("/api/workspace/v2/task-details", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "add_comment", projectId, taskId, taskTitle, body }) });
      const json = (await res.json()) as { data?: { comment?: WorkspaceTaskComment; activity?: WorkspaceActivityEvent | null }; error: string | null };
      if (!res.ok || !json.data?.comment) throw new Error(json.error ?? "Comment failed.");
      setComments((cur) => cur.map((c) => (c.id === tempId ? json.data!.comment! : c)));
      if (json.data.activity) setActivities((prev) => [json.data!.activity!, ...prev]);
    } catch (e) { setComments((cur) => cur.filter((c) => c.id !== tempId)); setErrorMsg(e instanceof Error ? e.message : "Comment error."); }
  };

  const toggleMilestone = async (id: string, isCompleted: boolean) => {
    const prev = milestones;
    setMilestones((cur) => cur.map((m) => (m.id === id ? { ...m, isCompleted } : m)));
    try {
      const res = await fetch("/api/workspace/v2/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "toggle_milestone", projectId, id, isCompleted }) });
      if (!res.ok) throw new Error("Failed to update milestone.");
    } catch (e) { setMilestones(prev); setErrorMsg(e instanceof Error ? e.message : "Milestone update failed."); }
  };

  const createMilestone = async (title: string, dueDate: string | null, phase: string | null = null) => {
    try {
      const res = await fetch("/api/workspace/v2/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "create_milestone", projectId, title, dueDate, phase }) });
      const json = (await res.json()) as { data?: { milestone?: WorkspaceMilestone }; error: string | null };
      if (!res.ok || !json.data?.milestone) throw new Error(json.error ?? "Failed.");
      setMilestones((cur) => [...cur, json.data!.milestone!]); showToast("Milestone added");
      onRefresh();
    } catch (e) { setErrorMsg(e instanceof Error ? e.message : "Milestone error."); }
  };

  const updateMilestone = async (id: string, patch: { title?: string; dueDate?: string | null; phase?: string | null; sort?: number; isCompleted?: boolean }): Promise<boolean> => {
    const prev = milestones;
    setMilestones((cur) => cur.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    try {
      const res = await fetch("/api/workspace/v2/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "update_milestone", projectId, id, ...patch }) });
      const json = (await res.json()) as { data?: { milestone?: WorkspaceMilestone }; error: string | null };
      if (!res.ok || !json.data?.milestone) throw new Error(json.error ?? "Update failed.");
      setMilestones((cur) => cur.map((m) => (m.id === id ? json.data!.milestone! : m)));
      showToast("Milestone updated");
      onRefresh();
      return true;
    } catch (e) {
      setMilestones(prev);
      setErrorMsg(e instanceof Error ? e.message : "Milestone update failed.");
      return false;
    }
  };

  const deleteMilestone = async (id: string) => {
    const prev = milestones;
    setMilestones((cur) => cur.filter((m) => m.id !== id));
    try {
      const res = await fetch("/api/workspace/v2/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "delete_milestone", projectId, id }) });
      if (!res.ok) throw new Error("Delete milestone failed.");
      showToast("Milestone deleted");
      onRefresh();
    } catch (e) { setMilestones(prev); setErrorMsg(e instanceof Error ? e.message : "Delete failed."); }
  };

  const createDocument = async (input: { kind: WorkspaceDocumentKind; title: string; content?: string }): Promise<WorkspaceDocument | null> => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/workspace/v2/documents", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "create_document", projectId, ...input }) });
      const json = (await res.json()) as { data?: { document?: WorkspaceDocument; version?: WorkspaceDocumentVersion | null }; error: string | null };
      if (!res.ok || !json.data?.document) throw new Error(json.error ?? "Create failed.");
      const created = json.data.document;
      setDocuments((cur) => [created, ...cur]);
      if (json.data.version) setDocumentVersions((cur) => [json.data!.version!, ...cur]);
      showToast("Document created");
      return created;
    } catch (e) { setErrorMsg(e instanceof Error ? e.message : "Create failed."); return null; }
  };

  const saveDocument = async (input: { id: string; title?: string; content: string; forceVersion?: boolean; isRestore?: boolean }): Promise<WorkspaceDocument | null> => {
    const prevDocs = documents;
    setDocuments((cur) => cur.map((d) => (d.id === input.id ? { ...d, content: input.content, updatedAt: new Date().toISOString() } : d)));
    try {
      const res = await fetch("/api/workspace/v2/documents", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "save_document", projectId, ...input }) });
      const json = (await res.json()) as { data?: { document?: WorkspaceDocument; version?: WorkspaceDocumentVersion | null; activity?: WorkspaceActivityEvent | null }; error: string | null };
      if (!res.ok || !json.data?.document) throw new Error(json.error ?? "Save failed.");
      const savedDoc = json.data.document;
      setDocuments((cur) => cur.map((d) => (d.id === savedDoc.id ? savedDoc : d)));
      if (json.data.version) setDocumentVersions((cur) => (cur.some((v) => v.id === json.data!.version!.id) ? cur : [json.data!.version!, ...cur]));
      if (json.data.activity) setActivities((cur) => [json.data!.activity!, ...cur]);
      if (input.isRestore) showToast("Version restored");
      else if (input.forceVersion) showToast("Document version saved");
      return savedDoc;
    } catch (e) { setDocuments(prevDocs); setErrorMsg(e instanceof Error ? e.message : "Document save failed."); return null; }
  };

  const linkDocumentTasks = async (docId: string, linkedTaskIds: string[]) => {
    const prevDocs = documents;
    setDocuments((cur) => cur.map((d) => (d.id === docId ? { ...d, linkedTaskIds } : d)));
    try {
      const res = await fetch("/api/workspace/v2/documents", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "link_tasks", projectId, id: docId, linkedTaskIds }) });
      const json = (await res.json()) as { data?: { document?: WorkspaceDocument }; error: string | null };
      if (!res.ok || !json.data?.document) throw new Error(json.error ?? "Link failed.");
      setDocuments((cur) => cur.map((d) => (d.id === docId ? json.data!.document! : d)));
      showToast("Task links updated");
    } catch (e) { setDocuments(prevDocs); setErrorMsg(e instanceof Error ? e.message : "Link failed."); }
  };

  const addDocToSubmission = async (docId: string, submissionItemId: string, markReady: boolean) => {
    try {
      const res = await fetch("/api/workspace/v2/documents", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "add_to_submission", projectId, docId, submissionItemId, markReady }) });
      const json = (await res.json()) as { data?: { submissionItem?: WorkspaceSubmissionItem }; error: string | null };
      if (!res.ok || !json.data?.submissionItem) throw new Error(json.error ?? "Failed to link submission.");
      setSubmissionItems((cur) => cur.map((s) => (s.id === submissionItemId ? json.data!.submissionItem! : s)));
      showToast("Added to submission checklist");
    } catch (e) { setErrorMsg(e instanceof Error ? e.message : "Submission link failed."); }
  };

  const upsertCheckin = async (did: string, next: string, blockers: string | null): Promise<WorkspaceCheckin | null> => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/workspace/v2/activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "upsert_checkin", projectId, did, next, blockers }),
      });
      const json = (await res.json()) as { data?: { checkin?: WorkspaceCheckin; isEdited?: boolean; activity?: WorkspaceActivityEvent | null }; error: string | null };
      if (!res.ok || !json.data?.checkin) throw new Error(json.error ?? "Check-in failed.");
      const saved = json.data.checkin;
      setCheckins((cur) => (cur.some((c) => c.id === saved.id) ? cur.map((c) => (c.id === saved.id ? saved : c)) : [saved, ...cur]));
      if (json.data.activity) setActivities((cur) => [json.data!.activity!, ...cur]);
      showToast(json.data.isEdited ? "Today's check-in updated" : "Check-in posted");
      return saved;
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Failed to post check-in.");
      return null;
    }
  };

  const updateProjectFocus = async (targetUserId: string, projectFocus: string): Promise<boolean> => {
    setErrorMsg(null);
    const prev = memberAvailability;
    const nowIso = new Date().toISOString();
    setMemberAvailability((cur) =>
      cur.some((a) => a.userId === targetUserId)
        ? cur.map((a) => (a.userId === targetUserId ? { ...a, projectFocus, updatedAt: nowIso } : a))
        : [...cur, { projectId, userId: targetUserId, hoursAvailable: 0, projectFocus, updatedAt: nowIso }]
    );
    try {
      const res = await fetch("/api/workspace/v2/activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_focus", projectId, targetUserId, projectFocus }),
      });
      const json = (await res.json()) as { data?: { availability?: WorkspaceMemberAvailability; activity?: WorkspaceActivityEvent | null }; error: string | null };
      if (!res.ok || !json.data?.availability) throw new Error(json.error ?? "Failed to update project focus.");
      const saved = json.data.availability;
      setMemberAvailability((cur) =>
        cur.some((a) => a.userId === saved.userId) ? cur.map((a) => (a.userId === saved.userId ? saved : a)) : [...cur, saved]
      );
      if (json.data.activity) setActivities((cur) => [json.data!.activity!, ...cur]);
      showToast("Project focus saved");
      return true;
    } catch (e) {
      setMemberAvailability(prev);
      setErrorMsg(e instanceof Error ? e.message : "Failed to update project focus.");
      return false;
    }
  };

  const updateSubmissionItemV2 = async (id: string, patch: { status?: "open" | "ready"; link?: string | null; note?: string; ownerId?: string | null; required?: boolean; title?: string; linkedDocId?: string | null }): Promise<boolean> => {
    setErrorMsg(null);
    const prev = submissionItems;
    const prevReqOpen = prev.filter((s) => s.required && s.status !== "ready").length;
    const nextList = prev.map((s) => (s.id === id ? { ...s, ...patch } : s));
    setSubmissionItems(nextList);
    try {
      const res = await fetch("/api/workspace/v2/submission", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "update_item", projectId, id, ...patch }) });
      const json = (await res.json()) as { data?: { submissionItem?: WorkspaceSubmissionItem; activity?: WorkspaceActivityEvent | null }; error: string | null };
      if (!res.ok || !json.data?.submissionItem) throw new Error(json.error ?? "Update failed.");
      const saved = json.data.submissionItem;
      const merged = prev.map((s) => (s.id === id ? saved : s));
      setSubmissionItems(merged);
      if (json.data.activity) setActivities((cur) => [json.data!.activity!, ...cur]);
      const nextReqOpen = merged.filter((s) => s.required && s.status !== "ready").length;
      if (prevReqOpen > 0 && nextReqOpen === 0) showToast("All required submission items are ready for Final review!");
      return true;
    } catch (e) { setSubmissionItems(prev); setErrorMsg(e instanceof Error ? e.message : "Update failed."); return false; }
  };

  const createSubmissionItem = async (input: { groupName: "Code and demo" | "Documents" | "Pitch" | "Team and rules"; title: string; required: boolean; requiresLink: boolean }): Promise<boolean> => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/workspace/v2/submission", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "create_item", projectId, ...input }) });
      const json = (await res.json()) as { data?: { submissionItem?: WorkspaceSubmissionItem }; error: string | null };
      if (!res.ok || !json.data?.submissionItem) throw new Error(json.error ?? "Create item failed.");
      setSubmissionItems((cur) => [...cur, json.data!.submissionItem!]); showToast("Checklist item added"); return true;
    } catch (e) { setErrorMsg(e instanceof Error ? e.message : "Create failed."); return false; }
  };

  const deleteSubmissionItem = async (id: string) => {
    const prev = submissionItems;
    setSubmissionItems((cur) => cur.filter((s) => s.id !== id));
    try {
      const res = await fetch("/api/workspace/v2/submission", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "delete_item", projectId, id }) });
      const json = (await res.json()) as { error: string | null };
      if (!res.ok) throw new Error(json.error ?? "Delete failed.");
      showToast("Custom item removed");
    } catch (e) { setSubmissionItems(prev); setErrorMsg(e instanceof Error ? e.message : "Delete failed."); }
  };

  const reorderSubmissionItems = async (orderedIds: string[]) => {
    const prev = submissionItems;
    const rank = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
    setSubmissionItems((cur) => cur.map((s) => (rank.has(s.id) ? { ...s, sort: rank.get(s.id)! } : s)));
    try {
      const res = await fetch("/api/workspace/v2/submission", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "reorder_items", projectId, orderedIds }) });
      if (!res.ok) throw new Error("Reorder failed.");
    } catch (e) { setSubmissionItems(prev); setErrorMsg(e instanceof Error ? e.message : "Reorder failed."); }
  };

  const mapJudgingCriterion = async (id: string, submissionItemId: string | null, linkedDocId: string | null) => {
    const prev = judgingCriteria;
    setJudgingCriteria((cur) => cur.map((j) => (j.id === id ? { ...j, submissionItemId, linkedDocId } : j)));
    try {
      const res = await fetch("/api/workspace/v2/submission", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "map_criterion", projectId, id, submissionItemId, linkedDocId }) });
      const json = (await res.json()) as { data?: { criterion?: WorkspaceJudgingCriterion }; error: string | null };
      if (!res.ok || !json.data?.criterion) throw new Error(json.error ?? "Mapping failed.");
      setJudgingCriteria((cur) => cur.map((j) => (j.id === id ? json.data!.criterion! : j)));
    } catch (e) { setJudgingCriteria(prev); setErrorMsg(e instanceof Error ? e.message : "Mapping failed."); }
  };

  const markProjectSubmitted = async (): Promise<boolean> => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/workspace/v2/submission", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "mark_submitted", projectId }) });
      const json = (await res.json()) as { data?: { status?: WorkspaceProjectStatus; submittedAt?: string | null; activity?: WorkspaceActivityEvent | null }; error: string | null };
      if (!res.ok) throw new Error(json.error ?? "Could not mark submitted.");
      setProjectStatus("submitted");
      setSubmittedAt(json.data?.submittedAt ?? new Date().toISOString());
      if (json.data?.activity) setActivities((cur) => [json.data!.activity!, ...cur]);
      showToast("Marked as submitted in HackPrep");
      onRefresh();
      return true;
    } catch (e) { setErrorMsg(e instanceof Error ? e.message : "Submit failed."); return false; }
  };

  const reopenProjectSubmission = async (): Promise<boolean> => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/workspace/v2/submission", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "reopen_submission", projectId }) });
      const json = (await res.json()) as { data?: { activity?: WorkspaceActivityEvent | null }; error: string | null };
      if (!res.ok) throw new Error(json.error ?? "Reopen failed.");
      setProjectStatus("active");
      setSubmittedAt(null);
      if (json.data?.activity) setActivities((cur) => [json.data!.activity!, ...cur]);
      showToast("Submission checklist reopened");
      onRefresh();
      return true;
    } catch (e) { setErrorMsg(e instanceof Error ? e.message : "Reopen failed."); return false; }
  };

  const setMyAvailability = async (hoursAvailable: number): Promise<boolean> => {
    setErrorMsg(null);
    const prev = memberAvailability;
    const existingFocus = memberAvailability.find((a) => a.userId === currentUserId)?.projectFocus ?? "";
    const optimistic: WorkspaceMemberAvailability = {
      projectId, userId: currentUserId, hoursAvailable, projectFocus: existingFocus, updatedAt: new Date().toISOString(),
    };
    setMemberAvailability((cur) => (cur.some((a) => a.userId === currentUserId) ? cur.map((a) => (a.userId === currentUserId ? optimistic : a)) : [...cur, optimistic]));
    try {
      const res = await fetch("/api/workspace/v2/availability", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, hoursAvailable }),
      });
      const json = (await res.json()) as { data?: { availability?: WorkspaceMemberAvailability; activity?: WorkspaceActivityEvent | null }; error: string | null };
      if (!res.ok || !json.data?.availability) throw new Error(json.error ?? "Failed to save availability.");
      const saved = json.data.availability;
      setMemberAvailability((cur) => (cur.some((a) => a.userId === saved.userId) ? cur.map((a) => (a.userId === saved.userId ? saved : a)) : [...cur, saved]));
      if (json.data.activity) setActivities((cur) => [json.data!.activity!, ...cur]);
      showToast("Availability updated");
      return true;
    } catch (e) {
      setMemberAvailability(prev);
      setErrorMsg(e instanceof Error ? e.message : "Failed to save availability.");
      return false;
    }
  };

  return {
    tasks, subtasks, comments, milestones, documents, documentVersions, lastRemoteDocUpdate, clearRemoteDocUpdate: () => setLastRemoteDocUpdate(null),
    checkins, activities, submissionItems, judgingCriteria, projectStatus, submittedAt, memberAvailability, isOffline, errorMsg, toastMsg,
    clearError: () => setErrorMsg(null),
    createTask, updateTask, deleteTask, addSubtask, toggleSubtask, reorderSubtask, deleteSubtask, addComment,
    toggleMilestone, createMilestone, updateMilestone, deleteMilestone, createDocument, saveDocument, linkDocumentTasks, addDocToSubmission,
    upsertCheckin, updateProjectFocus, updateSubmissionItemV2, createSubmissionItem, deleteSubmissionItem, reorderSubmissionItems, mapJudgingCriterion, markProjectSubmitted, reopenProjectSubmission, setMyAvailability,
  };
}
