import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { DashboardLogoutButton } from "@/components/auth/DashboardLogoutButton";

export default async function DashboardPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/?redirectTo=%2Fdashboard");
  }

  return (
    <main className="relative z-20 flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-white px-4 text-neutral-900">
      <h1 className="text-center text-3xl font-semibold tracking-tight text-neutral-900">
        system login
      </h1>
      <DashboardLogoutButton />
    </main>
  );
}
