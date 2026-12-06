import { NextResponse, type NextRequest } from "next/server";
import {
  getLoginDatabaseClient,
  hashPassword,
  mapLoginDatabaseError,
} from "@/lib/auth/login-database";
import { setSessionCookie } from "@/lib/auth/session";

interface SignUpBody {
  fullName?: unknown;
  email?: unknown;
  password?: unknown;
}

export async function POST(request: NextRequest) {
  let body: SignUpBody;
  try {
    body = (await request.json()) as SignUpBody;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON request body." }, { status: 400 });
  }

  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!fullName) {
    return NextResponse.json({ data: null, error: "Please enter your name." }, { status: 400 });
  }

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

    const { data: existing, error: lookupError } = await supabase
      .from("login_database")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (lookupError) {
      const mapped = mapLoginDatabaseError(lookupError.code, lookupError.message);
      return NextResponse.json({ data: null, error: mapped.error }, { status: mapped.status });
    }

    if (existing) {
      return NextResponse.json(
        { data: null, error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const { data: created, error: insertError } = await supabase
      .from("login_database")
      .insert({
        full_name: fullName,
        email,
        password_hash: passwordHash,
      })
      .select("id, full_name, email")
      .single();

    if (insertError || !created) {
      const mapped = mapLoginDatabaseError(
        insertError?.code,
        insertError?.message ?? "Insert failed."
      );
      return NextResponse.json({ data: null, error: mapped.error }, { status: mapped.status });
    }

    const user = {
      id: String(created.id),
      email: String(created.email),
      fullName: String(created.full_name ?? fullName),
    };

    await setSessionCookie(user);
    return NextResponse.json({ data: { user }, error: null }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Authentication service error.";
    return NextResponse.json({ data: null, error: message }, { status: 500 });
  }
}
