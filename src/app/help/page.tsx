import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { AppShell } from "@/components/app-shell/AppShell";
import { HelpCenterClient } from "@/components/help/HelpCenterClient";

export const dynamic = "force-dynamic";

export default async function HelpPage({
  searchParams,
}: {
  searchParams: Promise<{ article?: string }>;
}) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fhelp");

  const resolvedParams = await searchParams;
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";

  return (
    <AppShell pageTitle="Help & Support" userName={displayName} userEmail={user.email}>
      <HelpCenterClient initialArticleId={resolvedParams?.article} />
    </AppShell>
  );
}
