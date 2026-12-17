"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface DeleteIdeaDialogProps {
  ideaTitle: string | null;
  isDeleting: boolean;
  titleText?: string;
  confirmLabel?: string;
  descriptionText?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteIdeaDialog({
  ideaTitle,
  isDeleting,
  titleText = "Delete saved idea?",
  confirmLabel = "Delete Permanently",
  descriptionText,
  onCancel,
  onConfirm,
}: DeleteIdeaDialogProps) {
  return (
    <Dialog open={Boolean(ideaTitle)} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-md p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold text-text-main">
            <AlertTriangle className="h-5 w-5 text-danger-text" aria-hidden="true" />
            {titleText}
          </DialogTitle>
        </DialogHeader>
        <p className="mt-2 text-xs leading-relaxed text-text-secondary">
          {descriptionText ?? (
            <>
              This will permanently remove <strong className="text-text-main">{ideaTitle}</strong> from your saved ideas in Supabase.
            </>
          )}
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <Button type="button" size="sm" variant="secondary" onClick={onCancel} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onConfirm}
            disabled={isDeleting}
            className="bg-danger-text text-white hover:opacity-90"
          >
            {isDeleting ? "Processing..." : confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
