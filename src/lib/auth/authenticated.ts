import "server-only";
import { getSessionUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  isAdmin?: boolean;
}

export function isAdminEmail(email: string, appRole?: unknown): boolean {
  if (appRole === "admin") return true;
  const raw = process.env.ADMIN_EMAILS ?? process.env.HACKPREP_ADMIN_EMAILS ?? "";
  if (!raw.trim()) return false;
  const allowed = raw.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  return allowed.includes(email.trim().toLowerCase());
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const sessionUser = await getSessionUser();
  if (sessionUser) {
    return { ...sessionUser, isAdmin: isAdminEmail(sessionUser.email) };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return null;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    fullName: typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "",
    isAdmin: isAdminEmail(user.email, user.app_metadata?.role),
  };
}
