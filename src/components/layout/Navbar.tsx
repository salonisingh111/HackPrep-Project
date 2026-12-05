"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "./BrandLogo";
import { LoginModal } from "@/components/auth/LoginModal";

interface NavbarProps {
  initialUserEmail?: string | null;
}

export function Navbar({ initialUserEmail = null }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [userEmail, setUserEmail] = React.useState<string | null>(initialUserEmail);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = React.useState(false);

  React.useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserEmail(null);
    setIsMobileMenuOpen(false);
    router.refresh();
  };

  return (
    <>
      <header className="fixed left-0 top-0 z-50 w-full border-b border-[#9BEBC7]/15 bg-[#050B09]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] w-[min(92vw,1340px)] items-center justify-between gap-4">
          <BrandLogo />

          <nav aria-label="Main Navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150",
                    isActive
                      ? "bg-[#101B16] text-[#62E6AE]"
                      : "text-[#A5B0AA] hover:bg-[#101B16]/70 hover:text-[#F4F5F2]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {userEmail ? (
              <div className="hidden items-center gap-2.5 md:flex">
                <span className="max-w-[180px] truncate text-xs text-[#A5B0AA]" title={userEmail}>
                  {userEmail}
                </span>
                <Button variant="secondary" size="sm" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4" />
                  Log Out
                </Button>
              </div>
            ) : (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsLoginModalOpen(true)}
                  className="hidden md:inline-flex"
                >
                  Log In
                </Button>
                <Button asChild size="sm" className="px-3.5 sm:px-4">
                  <Link href="/signup">Get Started</Link>
                </Button>
              </>
            )}

            <button
              type="button"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#9BEBC7]/15 bg-[#101B16] text-[#F4F5F2] transition-colors duration-150 hover:border-[#62E6AE]/45 lg:hidden"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="max-h-[calc(100vh-76px)] overflow-y-auto border-t border-[#9BEBC7]/15 bg-[#050B09]/95 px-4 py-4 backdrop-blur-lg lg:hidden"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150",
                      isActive
                        ? "bg-[#101B16] text-[#62E6AE]"
                        : "text-[#A5B0AA] hover:bg-[#101B16] hover:text-[#F4F5F2]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#9BEBC7]/10 pt-4">
              {userEmail ? (
                <Button variant="secondary" className="col-span-2" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4" />
                  Log Out ({userEmail})
                </Button>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsLoginModalOpen(true);
                    }}
                  >
                    Log In
                  </Button>
                  <Button asChild onClick={() => setIsMobileMenuOpen(false)}>
                    <Link href="/signup">Get Started</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <LoginModal isOpen={isLoginModalOpen} onOpenChange={setIsLoginModalOpen} />
    </>
  );
}
