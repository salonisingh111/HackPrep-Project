import Link from "next/link";
import { LogOut } from "lucide-react";
import { NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface MobileNavDrawerProps {
  pathname: string;
  userEmail: string | null;
  onClose: () => void;
  onSignOut: () => void;
}

export function MobileNavDrawer({
  pathname,
  userEmail,
  onClose,
  onSignOut,
}: MobileNavDrawerProps) {
  return (
    <div
      id="mobile-nav-drawer"
      className="max-h-[calc(100vh-76px)] overflow-y-auto border-t border-[#9BEBC7]/15 bg-[#050B09]/95 px-4 py-4 backdrop-blur-lg lg:hidden"
    >
      <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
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
          <Button variant="secondary" className="col-span-2" onClick={onSignOut}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Log Out ({userEmail})
          </Button>
        ) : (
          <>
            <Button asChild variant="secondary" onClick={onClose}>
              <Link href="/login">Log In</Link>
            </Button>
            <Button asChild onClick={onClose}>
              <Link href="/signup">Get Started</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
