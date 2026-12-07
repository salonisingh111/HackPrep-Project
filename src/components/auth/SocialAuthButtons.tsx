"use client";

import * as React from "react";
import { Github } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSupabasePublicConfig, sanitizeRedirectPath } from "@/lib/supabase/config";
import { Button } from "@/components/ui/button";

interface SocialAuthButtonsProps {
  redirectTo?: string;
}

export function SocialAuthButtons({ redirectTo = "/dashboard" }: SocialAuthButtonsProps) {
  const { isConfigured, isGoogleOAuthEnabled, isGitHubOAuthEnabled } = getSupabasePublicConfig();
  const safeTarget = sanitizeRedirectPath(redirectTo, "/dashboard");
  const encodedRedirect = encodeURIComponent(safeTarget);
  const [oauthError, setOauthError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  if (!isConfigured || (!isGoogleOAuthEnabled && !isGitHubOAuthEnabled)) {
    return null;
  }

  const handleOAuth = async (provider: "github" | "google") => {
    setOauthError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setIsLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback?redirectTo=${encodedRedirect}`,
      },
    });
    if (error) {
      setIsLoading(false);
      setOauthError(error.message);
    }
  };

  return (
    <div className="mb-5 space-y-2.5">
      {isGitHubOAuthEnabled && (
        <Button type="button" variant="secondary" className="w-full" onClick={() => handleOAuth("github")} disabled={isLoading}>
          <Github className="h-4 w-4" aria-hidden="true" />
          Continue with GitHub
        </Button>
      )}
      {isGoogleOAuthEnabled && (
        <Button type="button" variant="secondary" className="w-full" onClick={() => handleOAuth("google")} disabled={isLoading}>
          Continue with Google
        </Button>
      )}
      {oauthError && <p className="text-xs text-rose-300">{oauthError}</p>}
    </div>
  );
}
