import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadTeamHubData } from "@/lib/teams/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { TeamHubClient } from "@/components/team-hub/TeamHubClient";

interface TeamHubPageProps {
  searchParams: Promise<{ q?: string; role?: string }>;
}

export default async function TeamHubPage({ searchParams }: TeamHubPageProps) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fteam-hub");

  const params = await searchParams;
  const query = params.q ?? "";
  const role = params.role ?? "";
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const initialData = await loadTeamHubData(user.id, query, role);

  return (
    <AppShell pageTitle="Team Hub" userName={displayName} userEmail={user.email}>
      <TeamHubClient initialData={initialData} initialQuery={query} initialRole={role} />
    </AppShell>
  );
}
