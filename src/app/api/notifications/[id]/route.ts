import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getDbClient } from "@/lib/notifications/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(_request: NextRequest, context: RouteContext) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ data: null, error: "Notification ID is required." }, { status: 400 });
  }

  const client = getDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  const { data: updated, error } = await client
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id, is_read, read_at")
    .maybeSingle();

  if (error) {
    if (isMissingSchemaRelation(error.code, error.message)) {
      return NextResponse.json(
        { data: null, error: "Notifications table is not created yet." },
        { status: 503 }
      );
    }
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

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ data: null, error: "Notification ID is required." }, { status: 400 });
  }

  const client = getDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  const { data: deleted, error } = await client
    .from("notifications")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    if (isMissingSchemaRelation(error.code, error.message)) {
      return NextResponse.json(
        { data: null, error: "Notifications table is not created yet." },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { data: null, error: "Failed to delete notification." },
      { status: 500 }
    );
  }

  if (!deleted) {
    return NextResponse.json({ data: null, error: "Notification not found." }, { status: 404 });
  }

  return NextResponse.json({ data: { deletedId: deleted.id }, error: null }, { status: 200 });
}
