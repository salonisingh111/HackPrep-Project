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
];

function buildLoginRedirect(request: NextRequest, targetPath: string): NextResponse {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  loginUrl.searchParams.set("redirectTo", targetPath);
  return NextResponse.redirect(loginUrl);
}

export async function updateSupabaseSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;
  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  const { url, anonKey, isConfigured } = getSupabasePublicConfig();
  if (!isConfigured) {
    return isProtected ? buildLoginRedirect(request, pathname) : response;
  }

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

  if (isProtected && !user) {
    return buildLoginRedirect(request, pathname);
  }

  return response;
}
