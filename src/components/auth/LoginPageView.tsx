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
    <main className="relative flex min-h-screen flex-1 items-center py-8 lg:py-0">
      <div className="mx-auto grid w-[min(92vw,1220px)] items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="lg:pr-6">
          <LoginBrandingColumn />
        </div>

        <div className="flex justify-center lg:justify-end">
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
