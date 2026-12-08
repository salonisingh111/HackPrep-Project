import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getDbClient, loadUserNotifications } from "@/lib/notifications/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const result = await loadUserNotifications(user.id);
  return NextResponse.json({ data: result, error: null }, { status: 200 });
}

export async function PATCH(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  if (body.action !== "mark_all_read") {
    return NextResponse.json({ data: null, error: "Invalid action." }, { status: 400 });
  }

  const client = getDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  const { error } = await client
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .eq("is_read", false);

  if (error) {
    if (isMissingSchemaRelation(error.code, error.message)) {
      return NextResponse.json(
        { data: null, error: "Notifications table is not created yet in Supabase." },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { data: null, error: "Failed to mark all notifications as read." },
      { status: 500 }
    );
  }

  return NextResponse.json({ data: { markedAll: true }, error: null }, { status: 200 });
}

export async function DELETE(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  if (body.confirm !== true) {
    return NextResponse.json(
      { data: null, error: "Confirmation is required to clear all notifications." },
      { status: 400 }
    );
  }

  const client = getDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  const { error } = await client.from("notifications").delete().eq("user_id", user.id);

  if (error) {
    if (isMissingSchemaRelation(error.code, error.message)) {
      return NextResponse.json(
        { data: null, error: "Notifications table is not created yet in Supabase." },
        { status: 503 }
      );
    }
    return NextResponse.json({ data: null, error: "Failed to clear notifications." }, { status: 500 });
  }

  return NextResponse.json({ data: { cleared: true }, error: null }, { status: 200 });
}
