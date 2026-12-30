"use client";

import * as React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NavigationLoaderProps {
  isOpen: boolean;
  title: string;
  stageText: string;
  isSlow?: boolean;
  errorMsg?: string | null;
  triggerRef?: React.RefObject<HTMLElement | null>;
  onCancel?: () => void;
  onRetry?: () => void;
  onStay: () => void;
}

export function NavigationLoader({
  isOpen, title, stageText, isSlow = false, errorMsg = null, triggerRef, onCancel, onRetry, onStay,
}: NavigationLoaderProps) {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const wasOpenRef = React.useRef(false);

  React.useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      requestAnimationFrame(() => cardRef.current?.focus());
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef?.current?.focus();
    }
  }, [isOpen, triggerRef]);

  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (errorMsg) onStay();
        else if (isSlow && onCancel) onCancel();
      } else if (e.key === "Tab" && cardRef.current) {
        const focusable = Array.from(
          cardRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), [href], [tabindex]:not([tabindex='-1'])")
        );
        if (focusable.length === 0) {
          e.preventDefault();
          cardRef.current.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isSlow, errorMsg, onCancel, onStay]);

  if (!isOpen) return null;

  return (
    <div
      className="hp-loader-overlay fixed inset-0 z-20 flex items-center justify-center bg-black/25 p-4 pt-16 backdrop-blur-[2px] dark:bg-black/45 lg:pl-64"
      aria-hidden={false}
    >
      <div
        ref={cardRef}
        role="status"
        aria-live="polite"
        aria-modal="true"
        aria-label={errorMsg ? "Navigation failed" : title}
        tabIndex={-1}
        className="hp-modal-pop w-full max-w-[min(90vw,420px)] space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 text-center text-text-main shadow-xl outline-none"
      >
        {errorMsg ? (
          <>
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-danger-border bg-danger-bg text-danger-text">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-text-main">Unable to open next module</h2>
              <p className="text-xs leading-relaxed text-text-secondary">{errorMsg}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              {onRetry && <Button type="button" size="sm" onClick={onRetry}><RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry</Button>}
              <Button type="button" variant="secondary" size="sm" onClick={onStay}>Stay on this page</Button>
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center" aria-hidden="true">
              <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
                <circle cx="28" cy="28" r="23" stroke="var(--border)" strokeWidth="4" />
                <circle
                  cx="28"
                  cy="28"
                  r="23"
                  stroke="var(--primary)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray="96 150"
                  className="hp-ring-spin"
                />
              </svg>
            </div>

            <div className="space-y-1">
              <h2 className="text-base font-bold text-text-main">{title}</h2>
              <p className="text-xs text-text-secondary">{stageText}</p>
              <div className="hp-reduced-dots items-center justify-center gap-1.5 pt-1" aria-hidden="true">
                <span className="hp-reduced-dot-1 h-1.5 w-1.5 rounded-full bg-accent-primary" />
                <span className="hp-reduced-dot-2 h-1.5 w-1.5 rounded-full bg-accent-primary" />
                <span className="hp-reduced-dot-3 h-1.5 w-1.5 rounded-full bg-accent-primary" />
              </div>
            </div>

            {isSlow && (
              <div className="space-y-3 border-t border-border-main pt-3">
                <p className="text-xs text-text-muted">This is taking longer than usual</p>
                {onCancel && (
                  <Button type="button" variant="secondary" className="min-h-[44px] w-full sm:w-auto" onClick={onCancel}>
                    Cancel
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
