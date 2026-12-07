export interface SupabasePublicConfig {
  url: string;
  anonKey: string;
  isConfigured: boolean;
  isGoogleOAuthEnabled: boolean;
  isGitHubOAuthEnabled: boolean;
}

export function getSupabasePublicConfig(): SupabasePublicConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

  return {
    url,
    anonKey,
    isConfigured: url.length > 0 && anonKey.length > 0,
    isGoogleOAuthEnabled: process.env.NEXT_PUBLIC_SUPABASE_GOOGLE_ENABLED === "true",
    isGitHubOAuthEnabled: process.env.NEXT_PUBLIC_SUPABASE_GITHUB_ENABLED === "true",
  };
}

/**
 * Sanitizes internal redirect destinations to prevent open-redirect vulnerabilities.
 */
export function sanitizeRedirectPath(rawPath: string | null | undefined, fallback = "/dashboard"): string {
  if (!rawPath) return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  if (/[\x00-\x1f]/.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}
