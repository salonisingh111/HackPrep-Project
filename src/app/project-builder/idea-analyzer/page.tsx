import { redirect } from "next/navigation";

export default function LegacyIdeaAnalyzerRedirectPage() {
  redirect("/project-builder/validator");
}
