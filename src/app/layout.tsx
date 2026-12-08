import type { Metadata } from "next";
import { WaveBackground } from "@/components/layout/WaveBackground";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "HackPrep — From Hackathon Idea to Project-Ready",
  description:
    "Plan your ideas, find your teammates, explore resources and build your next hackathon project — all in one place.",
};

const THEME_INIT_SCRIPT = `
(function () {
  try {
    var stored = localStorage.getItem("hackprep-theme");
    var pref = (stored === "dark" || stored === "day" || stored === "system") ? stored : "dark";
    var resolved = pref === "system"
      ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "day" : "dark")
      : pref;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved === "day" ? "light" : "dark";
    var density = localStorage.getItem("hackprep-density");
    document.documentElement.dataset.density = density === "compact" ? "compact" : "comfortable";
  } catch (e) {
    document.documentElement.dataset.theme = "dark";
    document.documentElement.dataset.density = "comfortable";
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-bg-main text-text-main antialiased selection:bg-accent-soft selection:text-text-main">
        <ThemeProvider>
          <WaveBackground />
          <div className="relative z-10 flex min-h-screen flex-col">{children}</div>
        </ThemeProvider>
      </body>
    </html>
  );
}
