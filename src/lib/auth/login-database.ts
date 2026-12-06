import "server-only";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { createAdminClient, createContextClient, resolveEnv } from "@supabase/server/core";

export interface LoginDatabaseRecord {
  id: string | number;
  full_name: string | null;
  email: string;
  password_hash: string;
}

export function getLoginDatabaseClient() {
  const { data: env, error } = resolveEnv();
  if (error || !env) {
    throw new Error(
      "Supabase environment is missing. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in .env.local."
    );
  }

  if (process.env.SUPABASE_SECRET_KEY?.trim()) {
    return createAdminClient();
  }

  return createContextClient();
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  const expectedBuf = Buffer.from(keyHex, "hex");
  const actualBuf = scryptSync(password, salt, 64);
  if (expectedBuf.length !== actualBuf.length) return false;

  return timingSafeEqual(expectedBuf, actualBuf);
}

export function mapLoginDatabaseError(code: string | undefined, message: string): {
  status: number;
  error: string;
} {
  if (code === "42703") {
    return {
      status: 500,
      error:
        "Table `login_database` is missing required columns (`full_name`, `email`, `password_hash`). Run `supabase/login_database.sql` in your Supabase SQL Editor.",
    };
  }

  if (code === "42501" || message.toLowerCase().includes("row-level security")) {
    return {
      status: 503,
      error:
        "Supabase RLS blocked access to `login_database`. Add your full `SUPABASE_SECRET_KEY` to `.env.local` or add an RLS policy for `login_database`.",
    };
  }

  return {
    status: 500,
    error: "Unable to complete authentication against `login_database`.",
  };
}
