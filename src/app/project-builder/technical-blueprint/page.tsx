import { redirect } from "next/navigation";

interface LegacyTechnicalBlueprintPageProps {
  searchParams: Promise<{ from?: string }>;
}

export default async function LegacyTechnicalBlueprintRedirectPage({
  searchParams,
}: LegacyTechnicalBlueprintPageProps) {
  const params = await searchParams;
  if (params.from) {
    redirect(`/project-builder/blueprint/new?from=${encodeURIComponent(params.from)}`);
  }
  redirect("/project-builder/blueprint");
}
