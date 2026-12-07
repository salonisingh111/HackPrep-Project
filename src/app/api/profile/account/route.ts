import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import {
  getLoginDatabaseClient,
  hashPassword,
  verifyPassword,
} from "@/lib/auth/login-database";
import { clearSessionCookie, setSessionCookie } from "@/lib/auth/session";
import { getProfileDbClient } from "@/lib/profile/load-profile";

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

  const action = typeof body.action === "string" ? body.action : "";

  if (action === "change_password") {
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
    if (!currentPassword || newPassword.length < 6) {
      return NextResponse.json(
        { data: null, error: "Enter current password and a new password (min 6 characters)." },
        { status: 400 }
      );
    }

    const db = getLoginDatabaseClient();
    const { data: row, error: fetchErr } = await db
      .from("login_database")
      .select("id, password_hash")
      .eq("email", user.email)
      .maybeSingle();

    if (fetchErr || !row || !verifyPassword(currentPassword, String(row.password_hash ?? ""))) {
      return NextResponse.json({ data: null, error: "Current password is incorrect." }, { status: 401 });
    }

    const { error: updateErr } = await db
      .from("login_database")
      .update({ password_hash: hashPassword(newPassword) })
      .eq("id", row.id);

    if (updateErr) {
      return NextResponse.json({ data: null, error: "Failed to update password." }, { status: 500 });
    }

    return NextResponse.json({ data: { message: "Password updated successfully." }, error: null });
  }

  if (action === "update_email") {
    const newEmail = typeof body.newEmail === "string" ? body.newEmail.trim().toLowerCase() : "";
    if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      return NextResponse.json({ data: null, error: "Please enter a valid email address." }, { status: 400 });
    }
    if (newEmail === user.email.toLowerCase()) {
      return NextResponse.json({ data: null, error: "New email matches your current email." }, { status: 400 });
    }

    const db = getLoginDatabaseClient();
    const { data: conflict } = await db
      .from("login_database")
      .select("id")
      .eq("email", newEmail)
      .maybeSingle();
    if (conflict) {
      return NextResponse.json({ data: null, error: "That email is already registered." }, { status: 409 });
    }

    const { error: updateErr } = await db
      .from("login_database")
      .update({ email: newEmail })
      .eq("email", user.email);

    if (updateErr) {
      return NextResponse.json({ data: null, error: "Failed to update email." }, { status: 500 });
    }

    const profileClient = getProfileDbClient();
    if (profileClient) {
      await profileClient
        .from("user_profiles")
        .update({ email: newEmail, is_email_verified: false, updated_at: new Date().toISOString() })
        .eq("user_id", user.id);
    }

    await setSessionCookie({ ...user, email: newEmail }, true);
    return NextResponse.json({
      data: { email: newEmail, message: "Email updated. Verification status reset to pending." },
      error: null,
    });
  }

  return NextResponse.json({ data: null, error: "Invalid account action." }, { status: 400 });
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

  if (body.confirmation !== "DELETE") {
    return NextResponse.json(
      { data: null, error: "Type DELETE to confirm account deletion." },
      { status: 400 }
    );
  }

  const profileClient = getProfileDbClient();
  if (profileClient) {
    await profileClient.from("user_profiles").delete().eq("user_id", user.id);
  }

  const db = getLoginDatabaseClient();
  await db.from("login_database").delete().eq("email", user.email);
  await clearSessionCookie();

  return NextResponse.json({ data: { deleted: true }, error: null }, { status: 200 });
}
