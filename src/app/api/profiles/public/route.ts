import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadPublicDiscoveryProfiles } from "@/lib/settings/server";

export async function GET(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const role = searchParams.get("role") ?? "";

  const result = await loadPublicDiscoveryProfiles(query, role);
  return NextResponse.json({ data: result, error: null }, { status: 200 });
}
