import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient, createContextClient, resolveEnv } from "@supabase/server/core";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";

export async function PATCH(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const { data: env, error: envError } = resolveEnv();
  if (envError || !env) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  const { id } = await context.params;
  const client = process.env.SUPABASE_SECRET_KEY?.trim()
    ? createAdminClient()
    : createContextClient();

  const { data: updated, error } = await client
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id, is_read, read_at")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { data: null, error: "Failed to mark notification as read." },
      { status: 500 }
    );
  }

  if (!updated) {
    return NextResponse.json({ data: null, error: "Notification not found." }, { status: 404 });
  }

  return NextResponse.json({ data: { notification: updated }, error: null }, { status: 200 });
}
