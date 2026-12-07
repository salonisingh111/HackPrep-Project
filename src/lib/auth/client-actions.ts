export interface AuthUserSummary {
  id: string;
  email: string;
  fullName: string;
}

interface AuthApiPayload {
  data: { user: AuthUserSummary } | null;
  error: string | null;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function submitAuthRequest(
  endpoint: "/api/auth/login" | "/api/auth/signup",
  body: Record<string, unknown>,
  fallbackError: string
): Promise<{ user: AuthUserSummary | null; error: string | null }> {
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const json = (await response.json()) as AuthApiPayload;
    if (!response.ok || json.error || !json.data) {
      return { user: null, error: json.error ?? fallbackError };
    }

    return { user: json.data.user, error: null };
  } catch {
    return { user: null, error: "Network error. Please try again." };
  }
}
