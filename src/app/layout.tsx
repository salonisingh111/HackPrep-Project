import type { Metadata } from "next";
import { WaveBackground } from "@/components/layout/WaveBackground";
import "./globals.css";

export const metadata: Metadata = {
  title: "HackPrep — From Hackathon Idea to Project-Ready",
  description:
    "Plan your ideas, find your teammates, explore resources and build your next hackathon project — all in one place.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#050B09] text-[#F4F5F2] antialiased selection:bg-[#62E6AE]/25 selection:text-[#F4F5F2]">
        <WaveBackground />
        <div className="relative z-10 flex min-h-screen flex-col pt-[76px]">{children}</div>
      </body>
    </html>
  );
}
