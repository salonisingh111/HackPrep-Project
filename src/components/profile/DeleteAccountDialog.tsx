"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface DeleteAccountDialogProps {
  isOpen: boolean;
  confirmText: string;
  isBusy: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmTextChange: (value: string) => void;
  onConfirmDelete: () => void;
}

export function DeleteAccountDialog({
  isOpen,
  confirmText,
  isBusy,
  onOpenChange,
  onConfirmTextChange,
  onConfirmDelete,
}: DeleteAccountDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-rose-200">
            <AlertTriangle className="h-5 w-5 text-rose-400" aria-hidden="true" />
            Delete Account
          </DialogTitle>
          <DialogDescription>
            This permanently removes your HackPrep profile, hackathon records, and credentials. Type
            DELETE to confirm.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Input
            value={confirmText}
            onChange={(e) => onConfirmTextChange(e.target.value)}
            placeholder="Type DELETE"
          />
          <div className="flex gap-3">
            <Button
              type="button"
              onClick={onConfirmDelete}
              disabled={confirmText !== "DELETE" || isBusy}
              className="bg-rose-600 text-white hover:bg-rose-500"
            >
              Confirm Deletion
            </Button>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
