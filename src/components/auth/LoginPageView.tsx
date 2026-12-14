import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { LoginBrandingColumn } from "./LoginBrandingColumn";
import { LoginPanel } from "./LoginPanel";

interface LoginPageViewProps {
  redirectTo?: string;
  isRedirectedFromProtected?: boolean;
  initialEmail?: string;
  isRegisteredNotice?: boolean;
}

export function LoginPageView({
  redirectTo = "/dashboard",
  isRedirectedFromProtected = false,
  initialEmail = "",
  isRegisteredNotice = false,
}: LoginPageViewProps) {
  return (
    <main className="relative flex min-h-screen flex-1 flex-col justify-center py-8 lg:py-0">
      <div className="mx-auto flex w-[min(92vw,1220px)] justify-end pb-4 lg:absolute lg:right-8 lg:top-6 lg:w-auto lg:pb-0">
        <ThemeSwitcher />
      </div>

      <div className="mx-auto grid w-[min(92vw,1220px)] items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="hp-report-enter lg:pr-6">
          <LoginBrandingColumn />
        </div>

        <div className="hp-report-enter flex justify-center lg:justify-end" style={{ animationDelay: "100ms" }}>
          <LoginPanel
            redirectTo={redirectTo}
            isRedirectedFromProtected={isRedirectedFromProtected}
            initialEmail={initialEmail}
            isRegisteredNotice={isRegisteredNotice}
          />
        </div>
      </div>
    </main>
  );
}
