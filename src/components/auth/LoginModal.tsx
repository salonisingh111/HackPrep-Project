"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LoginCard } from "./LoginCard";

interface LoginModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  redirectTo?: string;
}

export function LoginModal({ isOpen, onOpenChange, redirectTo = "/dashboard" }: LoginModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 overflow-hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Log in to HackPrep</DialogTitle>
          <DialogDescription>Sign in with your HackPrep email and password.</DialogDescription>
        </DialogHeader>
        <LoginCard
          redirectTo={redirectTo}
          onSuccess={() => onOpenChange(false)}
          className="border-0 bg-transparent shadow-none"
        />
      </DialogContent>
    </Dialog>
  );
}
