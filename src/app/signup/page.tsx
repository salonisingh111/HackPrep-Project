import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { sanitizeRedirectPath } from "@/lib/supabase/config";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { BrandLogo } from "@/components/layout/BrandLogo";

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
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        {params.redirectTo && (
          <div className="rounded-xl border border-[#62E6AE]/25 bg-[#101B16]/90 px-4 py-2.5 text-center text-xs font-medium text-[#9BEBC7]">
            Create an account to continue to{" "}
            <span className="text-[#F4F5F2]">{redirectTo}</span>
          </div>
        )}
        <SignUpForm redirectTo={redirectTo} />
      </div>
    </main>
  );
}
