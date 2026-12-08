"use client";

import * as React from "react";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TeamCreateFormProps {
  onCreated: () => void;
  onError: (msg: string) => void;
}

export function TeamCreateForm({ onCreated, onError }: TeamCreateFormProps) {
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [isBusy, setIsBusy] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      const json = (await res.json()) as { data: unknown; error: string | null };
      if (!res.ok || json.error) {
        onError(json.error ?? "Failed to create team.");
        return;
      }
      setName("");
      setDescription("");
      onCreated();
    } catch {
      onError("Network error while creating team.");
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 rounded-2xl border border-border-main bg-bg-card p-5 sm:grid-cols-[1fr_1.4fr_auto]">
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="New team name..." aria-label="Team name" disabled={isBusy} required />
      <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short mission or roles needed..." aria-label="Team description" disabled={isBusy} />
      <Button type="submit" disabled={isBusy || name.trim().length < 2}>
        {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
        Create Team
      </Button>
    </form>
  );
}
