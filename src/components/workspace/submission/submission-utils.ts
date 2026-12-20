import type {
  WorkspaceDocument,
  WorkspaceJudgingCriterion,
  WorkspaceMember,
  WorkspaceProjectSummary,
  WorkspaceSubmissionItem,
} from "@/lib/workspace/types";

export const SUBMISSION_GROUPS = ["Code and demo", "Documents", "Pitch", "Team and rules"] as const;
export type SubmissionGroup = (typeof SUBMISSION_GROUPS)[number];

export function normalizeSubmissionGroup(raw: string): SubmissionGroup {
  if (raw === "Code and demo" || raw === "Links" || raw === "Media & Assets") return "Code and demo";
  if (raw === "Documents" || raw === "Documentation" || raw === "Architecture") return "Documents";
  if (raw === "Pitch" || raw === "Pitch & Copy") return "Pitch";
  if (raw === "Team and rules" || raw === "Team") return "Team and rules";
  return "Code and demo";
}

export function isValidHttpUrl(raw: string | null | undefined): boolean {
  const s = raw?.trim() ?? "";
  if (!s) return false;
  try {
    const parsed = new URL(s);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    return parsed.hostname === "localhost" || parsed.hostname.includes(".");
  } catch {
    return false;
  }
}

export function itemRequiresLink(item: WorkspaceSubmissionItem): boolean {
  return item.requiresLink || /repository|demo link|video/i.test(item.title);
}

export function isDocumentsItem(item: WorkspaceSubmissionItem): boolean {
  return normalizeSubmissionGroup(item.groupName) === "Documents";
}

export function isTeamDetailsItem(item: WorkspaceSubmissionItem): boolean {
  return item.title.toLowerCase().includes("team details");
}

export function findLinkedDocument(
  item: WorkspaceSubmissionItem,
  documents: WorkspaceDocument[]
): WorkspaceDocument | null {
  if (item.linkedDocId) {
    const direct = documents.find((d) => d.id === item.linkedDocId);
    if (direct) return direct;
  }
  if (item.link?.includes("doc=")) {
    const match = item.link.match(/doc=([^&]+)/);
    if (match?.[1]) {
      const byQuery = documents.find((d) => d.id === decodeURIComponent(match[1]));
      if (byQuery) return byQuery;
    }
  }
  const lower = item.title.toLowerCase();
  if (lower.includes("problem") || lower.includes("solution")) {
    return documents.find((d) => d.kind === "solution" || d.kind === "problem") ?? null;
  }
  if (lower.includes("architecture")) {
    return documents.find((d) => d.kind === "architecture") ?? null;
  }
  return null;
}

export function getDeadlineDaysLeftLabel(deadlineIso: string | null): string {
  if (!deadlineIso) return "No deadline set";
  const ms = new Date(deadlineIso).getTime() - Date.now();
  if (Number.isNaN(ms)) return "No deadline set";
  if (ms <= 0) return "Deadline passed";
  const days = Math.floor(ms / 86_400_000);
  if (days >= 1) return `${days} day${days === 1 ? "" : "s"} left`;
  const hours = Math.max(1, Math.floor(ms / 3_600_000));
  return `${hours} hour${hours === 1 ? "" : "s"} left (< 1 day)`;
}

export function evaluateJudgingCriterion(
  criterion: WorkspaceJudgingCriterion,
  items: WorkspaceSubmissionItem[],
  documents: WorkspaceDocument[]
): { status: "Covered" | "Partly" | "Not covered"; reason: string } {
  const item = criterion.submissionItemId ? items.find((i) => i.id === criterion.submissionItemId) : null;
  const doc = criterion.linkedDocId ? documents.find((d) => d.id === criterion.linkedDocId) : null;

  if (item) {
    if (item.status === "ready") return { status: "Covered", reason: `Linked item "${item.title}" is Ready` };
    return { status: "Partly", reason: `Linked item "${item.title}" is currently Open` };
  }
  if (doc) {
    if (doc.content.trim().length >= 80) return { status: "Covered", reason: `Document "${doc.title}" has content (${doc.content.trim().length} chars)` };
    return { status: "Partly", reason: `Document "${doc.title}" is linked but brief` };
  }
  return { status: "Not covered", reason: "No checklist item or document mapped yet" };
}

export function buildSubmissionSummaryMarkdown(
  project: WorkspaceProjectSummary,
  items: WorkspaceSubmissionItem[],
  members: WorkspaceMember[],
  documents: WorkspaceDocument[],
  criteria: WorkspaceJudgingCriterion[]
): string {
  const memberName = (uid: string | null) => members.find((m) => m.userId === uid)?.fullName ?? "Unassigned";
  const lines: string[] = [
    `# ${project.name} — Hackathon Submission Summary`,
    `Hackathon: ${project.hackathonName || "Hackathon Project"}`,
    `Status: ${project.status === "submitted" ? "Marked ready in HackPrep (external platform submission handled separately)" : "In preparation"}`,
    `Team (${members.length}): ${members.map((m) => `${m.fullName} (${m.role})`).join(", ") || "Solo"}`,
    "",
    "## Checklist Items",
  ];

  for (const item of items) {
    const doc = findLinkedDocument(item, documents);
    const linkInfo = item.link ? ` · Link: ${item.link}` : doc ? ` · Doc: ${doc.title}` : "";
    const noteInfo = item.note ? ` · Note: ${item.note}` : "";
    lines.push(`- [${item.status === "ready" ? "x" : " "}] **${item.title}** (${item.required ? "Required" : "Optional"}) — Owner: ${memberName(item.ownerId)}${linkInfo}${noteInfo}`);
  }

  if (criteria.length > 0) {
    lines.push("", "## Judging Criteria Coverage");
    for (const c of criteria) {
      const ev = evaluateJudgingCriterion(c, items, documents);
      lines.push(`- **${c.criterion}** — ${ev.status} (${ev.reason})`);
    }
  }
  return lines.join("\n");
}
