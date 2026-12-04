import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LoginCard } from "@/components/auth/LoginCard";
import { sanitizeRedirectPath } from "@/lib/supabase/config";

interface LoginPageProps {
  searchParams: Promise<{ redirectTo?: string; next?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectTo = sanitizeRedirectPath(params.redirectTo ?? params.next, "/dashboard");

  return (
    <>
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md space-y-3">
          {params.redirectTo && (
            <div className="rounded-xl border border-[#62E6AE]/25 bg-[#101B16]/90 px-4 py-2.5 text-center text-xs font-medium text-[#9BEBC7]">
              Sign in to continue to <span className="text-[#F4F5F2]">{redirectTo}</span>
            </div>
          )}
          <LoginCard
            redirectTo={redirectTo}
            title="Log in to HackPrep"
            description="Sign in to access protected modules and resume where you left off."
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
