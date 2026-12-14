"use client";

import * as React from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import type { ProjectValidatorInput } from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";
import { ValidatorConstraintsFields } from "./ValidatorConstraintsFields";
import { ValidatorIdeaFields } from "./ValidatorIdeaFields";

interface ValidatorFormCardProps {
  input: ProjectValidatorInput;
  profileSkills: string[];
  isSubmitting: boolean;
  canSubmit: boolean;
  onChangeField: (field: keyof ProjectValidatorInput, value: string | string[]) => void;
  onSubmit: (e: React.FormEvent) => void;
  nameInputRef?: React.RefObject<HTMLInputElement | null>;
}

export function ValidatorFormCard({
  input,
  profileSkills,
  isSubmitting,
  canSubmit,
  onChangeField,
  onSubmit,
  nameInputRef,
}: ValidatorFormCardProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="hp-fade-up mx-auto max-w-[820px] space-y-6 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-8"
    >
      <ValidatorIdeaFields
        input={input}
        isDisabled={isSubmitting}
        onChangeField={(field, val) => onChangeField(field, val)}
        nameInputRef={nameInputRef}
      />

      <ValidatorConstraintsFields
        input={input}
        profileSkills={profileSkills}
        isDisabled={isSubmitting}
        onChangeField={onChangeField}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-main pt-5">
        <Button type="submit" disabled={isSubmitting || !canSubmit}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Validating Project...
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Validate Project
            </>
          )}
        </Button>

        {!canSubmit && (
          <p className="text-xs text-text-muted">
            Fill the 6 required fields above (min 10 chars for problem &amp; solution) to validate.
          </p>
        )}
      </div>
    </form>
  );
}
