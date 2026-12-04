import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ModuleFloatingCardProps {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  className?: string;
}

export function ModuleFloatingCard({
  title,
  description,
  href,
  icon: Icon,
  className,
}: ModuleFloatingCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-start gap-3 rounded-xl border border-[#9BEBC7]/20 bg-[#101B16]/88 p-3.5 text-left shadow-[0_14px_34px_rgba(0,0,0,0.48)] backdrop-blur-md transition-all duration-150 hover:-translate-y-1 hover:border-[#62E6AE]/55 hover:bg-[#14221C]/95 hover:shadow-[0_18px_40px_rgba(0,0,0,0.58),0_0_22px_rgba(98,230,174,0.12)]",
        className
      )}
    >
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#62E6AE]/30 bg-[#050B09]/90 text-[#62E6AE] transition-colors duration-150 group-hover:border-[#62E6AE]/60 group-hover:bg-[#62E6AE]/15">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>

      <div className="min-w-0">
        <h3 className="text-sm font-semibold leading-tight text-[#F4F5F2] transition-colors duration-150 group-hover:text-[#9BEBC7]">
          {title}
        </h3>
        <p className="mt-1 text-xs leading-snug text-[#A5B0AA]">{description}</p>
      </div>
    </Link>
  );
}
