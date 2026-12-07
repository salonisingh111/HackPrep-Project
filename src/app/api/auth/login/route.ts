import { NextResponse, type NextRequest } from "next/server";
import {
  getLoginDatabaseClient,
  mapLoginDatabaseError,
  verifyPassword,
  type LoginDatabaseRecord,
} from "@/lib/auth/login-database";
import { setSessionCookie } from "@/lib/auth/session";

interface LoginBody {
  email?: unknown;
  password?: unknown;
  rememberMe?: unknown;
}

export async function POST(request: NextRequest) {
  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON request body." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const isRemembered = typeof body.rememberMe === "boolean" ? body.rememberMe : true;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { data: null, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (password.length < 6) {
    return NextResponse.json(
      { data: null, error: "Password must be at least 6 characters." },
      { status: 400 }
    );
  }

  try {
    const supabase = getLoginDatabaseClient();

    const { data, error } = await supabase
      .from("login_database")
      .select("id, full_name, email, password_hash")
      .eq("email", email)
      .maybeSingle();

    if (error) {
      const mapped = mapLoginDatabaseError(error.code, error.message);
      return NextResponse.json({ data: null, error: mapped.error }, { status: mapped.status });
    }

    const record = data as LoginDatabaseRecord | null;
    if (!record || !record.password_hash || !verifyPassword(password, record.password_hash)) {
      return NextResponse.json(
        { data: null, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const user = {
      id: String(record.id),
      email: record.email,
      fullName: record.full_name ?? "",
    };

    await setSessionCookie(user, isRemembered);
    return NextResponse.json({ data: { user }, error: null }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Authentication service error.";
    return NextResponse.json({ data: null, error: message }, { status: 500 });
  }
}
