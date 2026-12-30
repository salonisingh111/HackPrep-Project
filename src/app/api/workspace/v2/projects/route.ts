import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { ensureUserProfile } from "@/lib/notifications/server";
import { DEFAULT_SUBMISSION_TEMPLATE } from "@/lib/workspace/blueprint-import";
import { getWorkspaceClient, loadWorkspaceHubData } from "@/lib/workspace/foundation-server";
import { buildTeamFromPreset } from "@/lib/workspace/team-presets";

const CreateManualSchema = z.object({
  name: z.string().trim().min(2, "Project name must be at least 2 characters.").max(120),
  description: z.string().trim().min(10, "Project description must be at least 10 characters.").max(1000).optional(),
  teamId: z.string().uuid().nullable().optional(),
  teamPreset: z.enum(["duo", "small", "squad", "open", "custom"]).nullable().optional(),
  customTeamName: z.string().trim().max(80).nullable().optional(),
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

  if (parsed.data.teamPreset === "custom" && (!parsed.data.customTeamName || parsed.data.customTeamName.length < 2)) {
    return NextResponse.json(
      { data: null, error: "Team name must be at least 2 characters." },
      { status: 400 }
    );
  }

  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  let resolvedTeamId: string | null = parsed.data.teamId ?? null;
  let createdTeamId: string | null = null;

  if (!resolvedTeamId && parsed.data.teamPreset) {
    await ensureUserProfile(ctx.client, user);
    const meta = buildTeamFromPreset(parsed.data.teamPreset, parsed.data.name, parsed.data.customTeamName);
    const { data: teamRow, error: teamErr } = await ctx.client
      .from("teams")
      .insert({ name: meta.name, description: meta.description, owner_id: user.id })
      .select("id")
      .single();

    if (teamErr || !teamRow) {
      return NextResponse.json(
        { data: null, error: "Unable to create selected team in Team Hub." },
        { status: 500 }
      );
    }

    createdTeamId = String((teamRow as { id: string }).id);
    resolvedTeamId = createdTeamId;
    await ctx.client
      .from("team_members")
      .upsert({ team_id: resolvedTeamId, user_id: user.id, role: "owner" }, { onConflict: "team_id,user_id" });
  }

  const { data, error } = await ctx.client.rpc("create_manual_workspace_project", {
    p_owner_id: user.id,
    p_team_id: resolvedTeamId,
    p_name: parsed.data.name,
    p_hackathon_name: parsed.data.hackathonName ?? null,
    p_submission_deadline: parsed.data.submissionDeadline ?? null,
    p_timezone: parsed.data.timezone,
    p_submission_items: DEFAULT_SUBMISSION_TEMPLATE,
  });

  if (error || !data) {
    if (createdTeamId) {
      await ctx.client.from("teams").delete().eq("id", createdTeamId).eq("owner_id", user.id);
    }
    const rawMsg = error?.message ?? "Failed to create workspace project.";
    const isMissingTable = rawMsg.toLowerCase().includes("could not find") || rawMsg.toLowerCase().includes("does not exist");
    const status = isMissingTable ? 503 : rawMsg.includes("not a member") ? 403 : 500;
    const safeMsg = isMissingTable
      ? "Project Workspace is temporarily unavailable right now. Please try again later."
      : "Unable to create workspace project.";
    return NextResponse.json({ data: null, error: safeMsg }, { status });
  }

  const result = data as { projectId?: string };
  if (result.projectId && parsed.data.description) {
    await ctx.client.from("documents").insert({
      project_id: result.projectId,
      kind: "problem",
      title: "Project Overview",
      content: parsed.data.description,
      updated_by: user.id,
    });
  }
  return NextResponse.json({ data: { projectId: result.projectId }, error: null }, { status: 201 });
}
