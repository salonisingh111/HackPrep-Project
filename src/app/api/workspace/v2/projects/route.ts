import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { DEFAULT_SUBMISSION_TEMPLATE } from "@/lib/workspace/blueprint-import";
import { getWorkspaceClient, loadWorkspaceHubData } from "@/lib/workspace/foundation-server";

const CreateManualSchema = z.object({
  name: z.string().trim().min(2, "Project name must be at least 2 characters.").max(120),
  teamId: z.string().uuid().nullable().optional(),
  hackathonName: z.string().trim().max(120).nullable().optional(),
  submissionDeadline: z.string().datetime({ offset: true }).nullable().optional(),
  timezone: z.string().trim().max(64).optional().default("UTC"),
});

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const hub = await loadWorkspaceHubData(user.id, Boolean(user.isAdmin));
  if (hub.status === "auth_expired") {
    return NextResponse.json({ data: null, error: "Session expired." }, { status: 401 });
  }
  return NextResponse.json({ data: hub, error: null }, { status: 200 });
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CreateManualSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { data: null, error: parsed.error.issues[0]?.message ?? "Invalid project payload." },
      { status: 400 }
    );
  }

  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const { data, error } = await ctx.client.rpc("create_manual_workspace_project", {
    p_owner_id: user.id,
    p_team_id: parsed.data.teamId ?? null,
    p_name: parsed.data.name,
    p_hackathon_name: parsed.data.hackathonName ?? null,
    p_submission_deadline: parsed.data.submissionDeadline ?? null,
    p_timezone: parsed.data.timezone,
    p_submission_items: DEFAULT_SUBMISSION_TEMPLATE,
  });

  if (error || !data) {
    const rawMsg = error?.message ?? "Failed to create workspace project.";
    const isMissingTable = rawMsg.toLowerCase().includes("could not find") || rawMsg.toLowerCase().includes("does not exist");
    const status = isMissingTable ? 503 : rawMsg.includes("not a member") ? 403 : 500;
    const safeMsg = isMissingTable && !user.isAdmin ? "Project Workspace is temporarily unavailable." : rawMsg;
    return NextResponse.json({ data: null, error: safeMsg }, { status });
  }

  const result = data as { projectId?: string };
  return NextResponse.json({ data: { projectId: result.projectId }, error: null }, { status: 201 });
}
