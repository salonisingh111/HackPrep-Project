"use client";

import { CheckCircle2 } from "lucide-react";

export function ValidatorToast({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="hp-toast-in fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-xl border border-accent-primary/40 bg-[#172B22] px-4 py-3 text-xs font-semibold text-white shadow-lg"
    >
      <CheckCircle2 className="h-4 w-4 text-[#62C99A]" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
