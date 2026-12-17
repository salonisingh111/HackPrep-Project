import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import {
  clearIdeaComparison,
  loadIdeaComparison,
  saveIdeaComparison,
} from "@/lib/idea-discovery/compare-server";
import { DiscoveryIdeaSchema } from "@/lib/idea-discovery/schema";

const ComparePutSchema = z.object({
  sourceType: z.enum(["generated", "saved"]),
  ideaIds: z.array(z.string().trim().min(1).max(160)).max(3),
  ideasSnapshot: z.array(DiscoveryIdeaSchema).max(3).default([]),
});

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const state = await loadIdeaComparison(user.id);
  return NextResponse.json({ data: state, error: null }, { status: 200 });
}

export async function PUT(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = ComparePutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { data: null, error: parsed.error.issues[0]?.message ?? "Invalid comparison selection." },
      { status: 400 }
    );
  }

  const res = await saveIdeaComparison({ user, ...parsed.data });
  if (!res.saved && !res.missingTable) {
    return NextResponse.json(
      { data: null, error: res.error ?? "Failed to persist comparison." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { data: { saved: res.saved, isLocalOnly: Boolean(res.missingTable) }, error: null },
    { status: 200 }
  );
}

export async function DELETE() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const res = await clearIdeaComparison(user.id);
  if (!res.cleared) {
    return NextResponse.json({ data: null, error: res.error ?? "Failed to clear comparison." }, { status: 500 });
  }
  return NextResponse.json({ data: { cleared: true }, error: null }, { status: 200 });
}
