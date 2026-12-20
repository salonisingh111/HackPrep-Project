import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getWorkspaceClient, verifyWorkspaceMember } from "@/lib/workspace/foundation-server";
import { mapActivityRow } from "@/lib/workspace/mappers";

const AvailabilitySchema = z.object({
  projectId: z.string().uuid(),
  hoursAvailable: z.number().min(0, "Hours cannot be negative.").max(500, "Max 500 hours."),
});

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = AvailabilitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ data: null, error: parsed.error.issues[0]?.message ?? "Invalid availability." }, { status: 400 });
  }

  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const perm = await verifyWorkspaceMember(ctx.client, user.id, parsed.data.projectId);
  if (!perm.isMember) return NextResponse.json({ data: null, error: "Not authorized for this project." }, { status: 403 });

  const nowIso = new Date().toISOString();
  const { data, error } = await ctx.client
    .from("workspace_member_availability")
    .upsert(
      {
        project_id: parsed.data.projectId,
        user_id: user.id,
        hours_available: parsed.data.hoursAvailable,
        updated_at: nowIso,
      },
      { onConflict: "project_id,user_id" }
    )
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ data: null, error: error?.message ?? "Failed to save availability." }, { status: 500 });
  }

  const { data: actRow } = await ctx.client
    .from("activity_events")
    .insert({
      project_id: parsed.data.projectId,
      actor_id: user.id,
      type: "availability_updated",
      entity_type: "workspace_member_availability",
      entity_id: user.id,
      summary: `Set available capacity to ${parsed.data.hoursAvailable}h until deadline`,
    })
    .select("*")
    .single();

  return NextResponse.json(
    {
      data: {
        availability: {
          projectId: String((data as { project_id: string }).project_id),
          userId: String((data as { user_id: string }).user_id),
          hoursAvailable: Number((data as { hours_available: number }).hours_available ?? 0),
          projectFocus: String((data as { project_focus?: string }).project_focus ?? ""),
          updatedAt: String((data as { updated_at: string }).updated_at),
        },
        activity: actRow ? mapActivityRow(actRow as Record<string, unknown>) : null,
      },
      error: null,
    },
    { status: 200 }
  );
}
