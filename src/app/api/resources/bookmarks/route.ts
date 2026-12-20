import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { ensureUserProfile, getDbClient, notifySaveStateChange } from "@/lib/notifications/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const url = typeof body.url === "string" ? body.url.trim() : "";
  const category = typeof body.category === "string" && body.category.trim() ? body.category.trim() : "General";
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";
  const resourceKey = typeof body.resourceKey === "string" && body.resourceKey.trim()
    ? body.resourceKey.trim()
    : `${title.toLowerCase()}:${url.toLowerCase()}`;
  const resourceId = typeof body.resourceId === "string" && body.resourceId.trim() ? body.resourceId.trim() : null;

  if (!title) return NextResponse.json({ data: null, error: "Bookmark title is required." }, { status: 400 });

  const client = getDbClient();
  if (!client) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  await ensureUserProfile(client, user);
  const { data: bookmark, error } = await client
    .from("resource_bookmarks")
    .upsert(
      { user_id: user.id, resource_id: resourceId, resource_key: resourceKey, title, category, url, notes },
      { onConflict: "user_id,resource_key" }
    )
    .select("*")
    .single();

  if (error || !bookmark) {
    if (error && isMissingSchemaRelation(error.code, error.message)) {
      return NextResponse.json({ data: null, error: "Resource bookmarks table missing. Run migration 0006." }, { status: 503 });
    }
    return NextResponse.json({ data: null, error: "Failed to save bookmark." }, { status: 500 });
  }

  await notifySaveStateChange({
    client,
    user,
    action: "saved",
    itemType: "Resource Bookmark",
    itemTitle: title,
    href: "/resource-hub",
    entityType: "resource_bookmark",
    entityId: String((bookmark as { id: string }).id),
  });

  return NextResponse.json({ data: { bookmark }, error: null }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }
  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id) return NextResponse.json({ data: null, error: "Bookmark ID required." }, { status: 400 });

  const client = getDbClient();
  if (!client) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const { data: deleted, error: delErr } = await client
    .from("resource_bookmarks")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id, title")
    .maybeSingle();

  if (delErr) {
    return NextResponse.json({ data: null, error: "Failed to remove bookmark." }, { status: 500 });
  }
  if (!deleted) {
    return NextResponse.json({ data: null, error: "Bookmark not found." }, { status: 404 });
  }

  await notifySaveStateChange({
    client,
    user,
    action: "unsaved",
    itemType: "Resource Bookmark",
    itemTitle: String((deleted as { title?: string }).title || "Bookmark"),
    href: "/resource-hub",
    entityType: "resource_bookmark",
    entityId: id,
  });

  return NextResponse.json({ data: { deleted: true }, error: null }, { status: 200 });
}
