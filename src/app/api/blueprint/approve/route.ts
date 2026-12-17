import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { areAllCoreSectionsReviewed } from "@/lib/blueprint/mappers";
import {
  executeAtomicBlueprintHandoff,
  type HandoffTaskInput,
  loadBlueprintById,
  updateBlueprintRecord,
} from "@/lib/blueprint/server";

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  let body: {
    blueprintId?: string;
    mode?: "approve_and_send" | "save_only" | "send_changes";
    keepLinked?: boolean;
    tasks?: HandoffTaskInput[];
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const blueprintId = (body.blueprintId ?? "").trim();
  if (!blueprintId) {
    return NextResponse.json({ data: null, error: "blueprintId is required." }, { status: 400 });
  }

  const loaded = await loadBlueprintById(user.id, blueprintId);
  if (!loaded.record) {
    return NextResponse.json({ data: null, error: "Blueprint not found." }, { status: 404 });
  }

  if (body.mode === "save_only") {
    const saved = await updateBlueprintRecord(user.id, blueprintId, { status: "saved" });
    if (!saved.updated) {
      return NextResponse.json({ data: null, error: saved.error ?? "Unable to save blueprint." }, { status: 500 });
    }
    return NextResponse.json({ data: { saved: true, updatedAt: saved.updatedAt }, error: null });
  }

  if (!areAllCoreSectionsReviewed(loaded.record.sectionStatus)) {
    return NextResponse.json(
      { data: null, error: "Mark every blueprint section as reviewed before approving to Workspace." },
      { status: 400 }
    );
  }

  const rawTasks = Array.isArray(body.tasks) ? body.tasks : [];
  if (rawTasks.length === 0) {
    return NextResponse.json(
      { data: null, error: "Select at least one task to send to Project Workspace." },
      { status: 400 }
    );
  }

  const unverifiedApiNames = new Set(
    loaded.record.sections.apis.items
      .filter((a) => {
        const v = a.verification;
        return (
          v.documentation_url.status === "unverified" ||
          v.pricing.status === "unverified" ||
          v.free_limits.status === "unverified" ||
          v.authentication.status === "unverified"
        );
      })
      .map((a) => a.name.toLowerCase())
  );

  // Enforce: unverified API items NEVER become Workspace tasks
  const filteredTasks: HandoffTaskInput[] = rawTasks
    .filter((t) => typeof t.title === "string" && t.title.trim().length > 0)
    .filter((t) => {
      const lower = t.title.toLowerCase();
      for (const name of unverifiedApiNames) {
        if (lower.includes(name) && t.phase.toLowerCase().includes("api")) return false;
      }
      return true;
    })
    .map((t) => ({
      title: t.title.trim().slice(0, 200),
      phase: (t.phase ?? "").trim().slice(0, 120),
      assignee_label: (t.assignee_label ?? "Member 1").trim().slice(0, 100),
      priority: t.priority === "high" || t.priority === "low" ? t.priority : "medium",
      due_date: typeof t.due_date === "string" && t.due_date.trim() ? t.due_date.trim() : null,
    }));

  if (filteredTasks.length === 0) {
    return NextResponse.json(
      { data: null, error: "Selected tasks only referenced unverified APIs; select verified project tasks first." },
      { status: 400 }
    );
  }

  const result = await executeAtomicBlueprintHandoff({
    userId: user.id,
    blueprintId,
    projectTitle: loaded.record.projectContext.projectName,
    ideaSummary: loaded.record.sections.summary.mvp_scope,
    keepLinked: body.keepLinked !== false,
    tasks: filteredTasks,
  });

  if (result.error) {
    return NextResponse.json({ data: null, error: result.error }, { status: 500 });
  }

  return NextResponse.json({
    data: {
      projectId: result.projectId,
      workspaceId: result.workspaceId,
      insertedCount: result.insertedCount,
    },
    error: null,
  });
}
