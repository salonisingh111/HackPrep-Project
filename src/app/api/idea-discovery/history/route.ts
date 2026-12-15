import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadDiscoveryHistory } from "@/lib/idea-discovery/server";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const items = await loadDiscoveryHistory(user.id, 12);
  return NextResponse.json({ data: { items }, error: null }, { status: 200 });
}
