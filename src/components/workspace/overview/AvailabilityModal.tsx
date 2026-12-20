"use client";

import * as React from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AvailabilityModalProps {
  isOpen: boolean;
  currentHours: number | null;
  onClose: () => void;
  onSave: (hours: number) => Promise<boolean>;
}

export function AvailabilityModal({ isOpen, currentHours, onClose, onSave }: AvailabilityModalProps) {
  const [hours, setHours] = React.useState(currentHours !== null ? String(currentHours) : "");
  const [isBusy, setIsBusy] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setHours(currentHours !== null ? String(currentHours) : "");
      setErrorMsg(null);
    }
  }, [isOpen, currentHours]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(hours);
    if (Number.isNaN(num) || num < 0 || num > 500) {
      setErrorMsg("Enter valid hours between 0 and 500.");
      return;
    }
    setIsBusy(true);
    setErrorMsg(null);
    const ok = await onSave(num);
    setIsBusy(false);
    if (ok) onClose();
    else setErrorMsg("Unable to save availability.");
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="avail-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-border-main pb-3">
          <h2 id="avail-title" className="text-base font-bold text-text-main">Set my availability</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-1.5 text-xs">
          <label htmlFor="avail-hours" className="font-semibold text-text-main">Hours available until submission deadline</label>
          <Input id="avail-hours" type="number" step="0.5" min="0" max="500" value={hours} onChange={(e) => setHours(e.target.value)} placeholder="e.g. 16" required autoFocus />
          <p className="text-[11px] text-text-muted">Summed across teammates to compare against open task estimates.</p>
        </div>

        {errorMsg && <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger-text">{errorMsg}</p>}

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" disabled={isBusy}>{isBusy ? "Saving..." : "Save hours"}</Button>
        </div>
      </form>
    </div>
  );
}
