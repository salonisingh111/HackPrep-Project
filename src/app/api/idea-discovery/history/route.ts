import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import {
  deleteDiscoveryHistoryRun,
  loadDiscoveryHistory,
} from "@/lib/idea-discovery/server";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const items = await loadDiscoveryHistory(user.id, 12);
  return NextResponse.json({ data: { items }, error: null }, { status: 200 });
}

export async function DELETE(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const requestId = request.nextUrl.searchParams.get("requestId")?.trim() ?? "";
  if (!requestId) {
    return NextResponse.json({ data: null, error: "Generation request ID is required." }, { status: 400 });
  }

  const res = await deleteDiscoveryHistoryRun(user.id, requestId);
  if (!res.deleted) {
    return NextResponse.json(
      { data: null, error: res.error ?? "Failed to delete history record." },
      { status: res.notFound ? 404 : 500 }
    );
  }

  return NextResponse.json({ data: { deletedRequestId: requestId }, error: null }, { status: 200 });
}
