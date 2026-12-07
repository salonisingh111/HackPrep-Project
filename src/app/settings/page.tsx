import { ShellModulePage } from "@/components/app-shell/ShellModulePage";

export default function SettingsPage() {
  return (
    <ShellModulePage
      title="Settings"
      routePath="/settings"
      summary="Configure workspace preferences and account security settings."
    />
  );
}
