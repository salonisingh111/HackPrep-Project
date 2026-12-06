import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { NAV_ITEMS } from "@/lib/navigation";

export function Footer() {
  return (
    <footer className="border-t border-[#9BEBC7]/15 bg-[#050B09]/95 py-16">
      <div className="mx-auto w-[min(92vw,1340px)]">
        <div className="grid gap-10 pb-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A5B0AA]">
              An all-in-one Hackathon Preparation and Project Development Platform built to help
              students and builders plan, collaborate, and ship.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-[#F4F5F2]">Modules</h3>
            <ul className="space-y-1">
              {NAV_ITEMS.filter((item) => item.href !== "/").map((item) => (
                <li key={item.label}>
                  <Link
                    href="#modules"
                    className="inline-flex min-h-[40px] items-center text-sm text-[#A5B0AA] transition-colors duration-150 hover:text-[#62E6AE]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-[#F4F5F2]">Account</h3>
            <ul className="space-y-1">
              <li>
                <Link
                  href="/"
                  className="inline-flex min-h-[40px] items-center text-sm text-[#A5B0AA] transition-colors duration-150 hover:text-[#62E6AE]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="#hero-login"
                  className="inline-flex min-h-[40px] items-center text-sm text-[#A5B0AA] transition-colors duration-150 hover:text-[#62E6AE]"
                >
                  Log In
                </Link>
              </li>
              <li>
                <Link
                  href="#hero-login"
                  className="inline-flex min-h-[40px] items-center text-sm text-[#A5B0AA] transition-colors duration-150 hover:text-[#62E6AE]"
                >
                  Sign Up
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-[#9BEBC7]/10 pt-6 text-xs text-[#A5B0AA] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} HackPrep. Hackathon Preparation Platform.</p>
        </div>
      </div>
    </footer>
  );
}
