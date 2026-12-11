import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import {
  deleteValidationRecord,
  loadValidationHistory,
} from "@/lib/project-validator/server";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const history = await loadValidationHistory(user.id);
  return NextResponse.json({ data: history, error: null }, { status: 200 });
}

export async function DELETE(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const idFromQuery = request.nextUrl.searchParams.get("id")?.trim() ?? "";
  let id = idFromQuery;

  if (!id) {
    try {
      const body = (await request.json()) as Record<string, unknown>;
      if (typeof body.id === "string") id = body.id.trim();
    } catch {
      // Ignore parse errors when checking fallback body.
    }
  }

  if (!id) {
    return NextResponse.json({ data: null, error: "Validation ID is required." }, { status: 400 });
  }

  const result = await deleteValidationRecord(user.id, id);
  if (!result.deleted) {
    return NextResponse.json(
      { data: null, error: result.error ?? "Could not delete validation." },
      { status: 400 }
    );
  }

  return NextResponse.json({ data: { deleted: true, id }, error: null }, { status: 200 });
}
