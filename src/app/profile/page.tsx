import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadProfilePageData } from "@/lib/profile/load-profile";
import { ProfileClient } from "@/components/profile/ProfileClient";

export default async function ProfilePage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/?redirectTo=%2Fprofile");
  }

  const profileData = await loadProfilePageData(user);

  return <ProfileClient initialData={profileData} />;
}
