import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadBlueprintById } from "@/lib/blueprint/server";
import { loadValidationById } from "@/lib/project-validator/server";
import { buildBlueprintImportPayloads } from "@/lib/workspace/blueprint-import";
import { getWorkspaceClient } from "@/lib/workspace/foundation-server";

const ImportBlueprintSchema = z.object({
  blueprintId: z.string().uuid(),
  teamId: z.string().uuid().nullable().optional(),
  name: z.string().trim().min(2).max(120).optional(),
  hackathonName: z.string().trim().max(120).nullable().optional(),
  submissionDeadline: z.string().datetime({ offset: true }).nullable().optional(),
  timezone: z.string().trim().max(64).optional().default("UTC"),
  allowDuplicate: z.boolean().optional().default(false),
  roleAssignments: z.record(z.string(), z.string().nullable()).optional().default({}),
});

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = ImportBlueprintSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { data: null, error: parsed.error.issues[0]?.message ?? "Invalid blueprint import payload." },
      { status: 400 }
    );
  }

  const bpRes = await loadBlueprintById(user.id, parsed.data.blueprintId);
  if (!bpRes.record) {
    return NextResponse.json({ data: null, error: bpRes.errorMessage ?? "Blueprint not found." }, { status: 404 });
  }
  if (bpRes.record.status !== "approved") {
    return NextResponse.json(
      { data: null, error: "Draft blueprints cannot be imported. Approve this Technical Blueprint first." },
      { status: 400 }
    );
  }

  const validationRes = bpRes.record.sourceValidationId
    ? await loadValidationById(user.id, bpRes.record.sourceValidationId)
    : null;

  const payloads = buildBlueprintImportPayloads(
    bpRes.record,
    validationRes?.record ?? null,
    parsed.data.roleAssignments
  );

  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const { data, error } = await ctx.client.rpc("create_workspace_project_from_blueprint", {
    p_owner_id: user.id,
    p_team_id: parsed.data.teamId ?? null,
    p_blueprint_id: bpRes.record.id,
    p_name: parsed.data.name ?? bpRes.record.projectContext.projectName,
    p_hackathon_name: parsed.data.hackathonName ?? null,
    p_submission_deadline: parsed.data.submissionDeadline ?? null,
    p_timezone: parsed.data.timezone,
    p_allow_duplicate: parsed.data.allowDuplicate,
    p_milestones: payloads.milestones,
    p_tasks: payloads.tasks,
    p_documents: payloads.documents,
    p_submission_items: payloads.submissionItems,
    p_judging_criteria: payloads.judgingCriteria,
  });

  if (error || !data) {
    const msg = error?.message ?? "Atomic blueprint import failed.";
    if (msg.startsWith("DUPLICATE_BLUEPRINT_PROJECT:")) {
      const existingId = msg.split(":")[1] ?? "";
      return NextResponse.json(
        {
          data: { existingProjectId: existingId },
          error: "An active workspace project already exists for this blueprint revision.",
        },
        { status: 409 }
      );
    }
    const isMissingSchema = msg.toLowerCase().includes("could not find") || msg.toLowerCase().includes("does not exist");
    const status = isMissingSchema ? 503 : msg.includes("unauthorized") || msg.includes("not a member") ? 403 : 500;
    const safeMsg = isMissingSchema
      ? "Project Workspace is temporarily unavailable right now. Please try again later."
      : status === 403
        ? "You do not have permission to import into the selected team."
        : "Unable to import blueprint right now. Please try again.";
    return NextResponse.json({ data: null, error: safeMsg }, { status });
  }

  const resObj = data as { projectId: string; centralProjectId: string | null; taskCount: number };
  return NextResponse.json({ data: resObj, error: null }, { status: 201 });
}
