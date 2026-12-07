import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
}

export const SESSION_COOKIE_NAME = "hackprep_session";
const PERSISTENT_TTL_SECONDS = 60 * 60 * 24 * 30;
const EPHEMERAL_TTL_SECONDS = 60 * 60 * 12;

function getSigningSecret(): string {
  return (
    process.env.SESSION_SECRET?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_PUBLISHABLE_KEY?.trim() ||
    "hackprep-dev-fallback-secret"
  );
}

function signPayload(encodedPayload: string): string {
  return createHmac("sha256", getSigningSecret()).update(encodedPayload).digest("base64url");
}

export function createSessionToken(user: SessionUser, ttlSeconds: number): string {
  const expiresAt = Date.now() + ttlSeconds * 1000;
  const payload = JSON.stringify({ ...user, exp: expiresAt });
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  const expectedSig = signPayload(encoded);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (providedBuf.length !== expectedBuf.length || !timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as {
      id?: string;
      email?: string;
      fullName?: string;
      exp?: number;
    };
    if (!parsed.id || !parsed.email || typeof parsed.exp !== "number" || Date.now() > parsed.exp) {
      return null;
    }
    return {
      id: parsed.id,
      email: parsed.email,
      fullName: parsed.fullName ?? "",
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
}

export async function setSessionCookie(user: SessionUser, isRemembered = true): Promise<void> {
  const cookieStore = await cookies();
  const ttlSeconds = isRemembered ? PERSISTENT_TTL_SECONDS : EPHEMERAL_TTL_SECONDS;
  cookieStore.set(SESSION_COOKIE_NAME, createSessionToken(user, ttlSeconds), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(isRemembered ? { maxAge: PERSISTENT_TTL_SECONDS } : {}),
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
