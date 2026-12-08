import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { sanitizeRedirectPath } from "@/lib/supabase/config";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";

interface SignUpPageProps {
  searchParams: Promise<{ redirectTo?: string; next?: string }>;
}

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const params = await searchParams;
  const redirectTo = sanitizeRedirectPath(params.redirectTo ?? params.next, "/dashboard");
  const user = await getAuthenticatedUser();

  if (user) {
    redirect(redirectTo);
  }

  return (
    <main className="flex min-h-screen flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between gap-3">
          <BrandLogo />
          <ThemeSwitcher compact />
        </div>
        {params.redirectTo && (
          <div className="rounded-xl border border-accent-primary/30 bg-bg-card px-4 py-2.5 text-center text-xs font-medium text-accent-secondary">
            Create an account to continue to{" "}
            <span className="text-text-main">{redirectTo}</span>
          </div>
        )}
        <SignUpForm redirectTo={redirectTo} />
      </div>
    </main>
  );
}
