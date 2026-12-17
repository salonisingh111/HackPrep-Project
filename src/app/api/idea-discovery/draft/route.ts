import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import {
  deleteDiscoveryDraft,
  loadDiscoveryDraft,
  saveDiscoveryDraft,
} from "@/lib/idea-discovery/server";
import { normalizeDiscoveryBrief, type IdeaDiscoveryBrief } from "@/lib/idea-discovery/types";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const result = await loadDiscoveryDraft(user.id);
  return NextResponse.json({ data: result, error: null }, { status: 200 });
}

export async function PUT(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  let body: { step?: unknown; brief?: Partial<IdeaDiscoveryBrief> };
  try {
    body = (await request.json()) as { step?: unknown; brief?: Partial<IdeaDiscoveryBrief> };
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const rawStep = Number(body.step);
  const step: 1 | 2 | 3 = rawStep === 2 || rawStep === 3 ? rawStep : 1;
  const brief = normalizeDiscoveryBrief(body.brief);

  const res = await saveDiscoveryDraft(user, step, brief);
  if (!res.saved) {
    const isMissing = Boolean(res.error?.includes("missing"));
    return NextResponse.json(
      { data: null, error: res.error ?? "Unable to save wizard draft." },
      { status: isMissing ? 503 : 500 }
    );
  }

  return NextResponse.json({ data: { updatedAt: res.updatedAt }, error: null }, { status: 200 });
}

export async function DELETE() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const res = await deleteDiscoveryDraft(user.id);
  if (!res.deleted) {
    const isMissing = Boolean(res.error?.includes("missing"));
    return NextResponse.json(
      { data: null, error: res.error ?? "Unable to clear wizard draft." },
      { status: isMissing ? 503 : 500 }
    );
  }
  return NextResponse.json({ data: { cleared: true }, error: null }, { status: 200 });
}
