import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicConfig } from "./config";

interface CookieEntry {
  name: string;
  value: string;
  options: CookieOptions;
}

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/project-builder",
  "/team-hub",
  "/resource-hub",
  "/project-workspace",
  "/workspace",
  "/profile",
  "/settings",
  "/help",
] as const;

export async function updateSupabaseSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });
  const { pathname, search } = request.nextUrl;

  const isProtectedRoute = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  const sessionToken = request.cookies.get("hackprep_session")?.value ?? "";
  const hasAppSession = sessionToken.includes(".") && sessionToken.split(".").length === 2;

  const { url, anonKey, isConfigured } = getSupabasePublicConfig();
  let hasSupabaseUser = false;

  if (isConfigured) {
    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieEntry[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();
    hasSupabaseUser = Boolean(user);
  }

  if (isProtectedRoute && !hasAppSession && !hasSupabaseUser) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/";
    loginUrl.search = "";
    loginUrl.searchParams.set("redirectTo", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}
