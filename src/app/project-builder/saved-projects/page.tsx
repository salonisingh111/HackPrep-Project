import { redirect } from "next/navigation";

export default function LegacySavedProjectsRedirectPage() {
  redirect("/project-builder/idea-generator?tab=saved");
}
