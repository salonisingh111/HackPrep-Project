import { redirect } from "next/navigation";

export default async function WorkspaceProjectIndexPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  redirect(`/workspace/${encodeURIComponent(projectId)}/overview`);
}
