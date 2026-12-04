import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { sanitizeRedirectPath } from "@/lib/supabase/config";

interface SignUpPageProps {
  searchParams: Promise<{ redirectTo?: string; next?: string }>;
}

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const params = await searchParams;
  const redirectTo = sanitizeRedirectPath(params.redirectTo ?? params.next, "/dashboard");

  return (
    <>
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md space-y-3">
          {params.redirectTo && (
            <div className="rounded-xl border border-[#62E6AE]/25 bg-[#101B16]/90 px-4 py-2.5 text-center text-xs font-medium text-[#9BEBC7]">
              Create an account to continue to{" "}
              <span className="text-[#F4F5F2]">{redirectTo}</span>
            </div>
          )}
          <SignUpForm redirectTo={redirectTo} />
        </div>
      </main>
      <Footer />
    </>
  );
}
