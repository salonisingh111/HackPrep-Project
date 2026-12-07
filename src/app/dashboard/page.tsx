import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadDashboardData } from "@/lib/dashboard/load-dashboard-data";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export default async function DashboardPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/?redirectTo=%2Fdashboard");
  }

  const dashboardData = await loadDashboardData(user.id);
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  return (
    <DashboardClient
      userName={displayName}
      userEmail={user.email}
      formattedDate={formattedDate}
      initialData={dashboardData}
    />
  );
}
