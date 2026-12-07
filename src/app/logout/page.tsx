import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { LogoutConfirmCard } from "@/components/auth/LogoutConfirmCard";

export default async function LogoutPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/");
  }

  return (
    <main className="flex min-h-screen flex-1 items-center justify-center px-4 py-12">
      <LogoutConfirmCard userEmail={user.email} />
    </main>
  );
}
