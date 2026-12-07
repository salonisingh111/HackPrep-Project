import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { sanitizeRedirectPath } from "@/lib/supabase/config";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { BrandLogo } from "@/components/layout/BrandLogo";

interface ForgotPasswordPageProps {
  searchParams: Promise<{ redirectTo?: string; next?: string }>;
}

export default async function ForgotPasswordPage({ searchParams }: ForgotPasswordPageProps) {
  const params = await searchParams;
  const redirectTo = sanitizeRedirectPath(params.redirectTo ?? params.next, "/dashboard");
  const user = await getAuthenticatedUser();

  if (user) {
    redirect(redirectTo);
  }

  return (
    <main className="flex min-h-screen flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        <ForgotPasswordForm redirectTo={redirectTo} />
      </div>
    </main>
  );
}
