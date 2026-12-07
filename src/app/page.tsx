import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { sanitizeRedirectPath } from "@/lib/supabase/config";
import { LoginPageView } from "@/components/auth/LoginPageView";

interface RootLoginPageProps {
  searchParams: Promise<{
    redirectTo?: string;
    next?: string;
    registered?: string;
    email?: string;
  }>;
}

export default async function HomePage({ searchParams }: RootLoginPageProps) {
  const params = await searchParams;
  const redirectTo = sanitizeRedirectPath(params.redirectTo ?? params.next, "/dashboard");
  const user = await getAuthenticatedUser();

  if (user) {
    redirect(redirectTo);
  }

  return (
    <LoginPageView
      redirectTo={redirectTo}
      isRedirectedFromProtected={Boolean(params.redirectTo ?? params.next)}
      initialEmail={typeof params.email === "string" ? params.email : ""}
      isRegisteredNotice={params.registered === "1"}
    />
  );
}
