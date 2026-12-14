"use client";

import type { ProjectValidatorInput } from "@/lib/project-validator/types";
import { Input } from "@/components/ui/input";
import { ValidatorOptionalFields } from "./ValidatorOptionalFields";

interface ValidatorConstraintsFieldsProps {
  input: ProjectValidatorInput;
  profileSkills: string[];
  isDisabled: boolean;
  onChangeField: (field: keyof ProjectValidatorInput, value: string | string[]) => void;
}

export function ValidatorConstraintsFields({
  input,
  profileSkills,
  isDisabled,
  onChangeField,
}: ValidatorConstraintsFieldsProps) {
  return (
    <>
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-text-main">Your constraints</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="val-team-size" className="block text-xs font-semibold text-text-main">
              Team size <span aria-hidden="true" className="text-accent-primary">*</span>
            </label>
            <Input
              id="val-team-size"
              placeholder="e.g. 2 members"
              value={input.teamSize}
              onChange={(e) => onChangeField("teamSize", e.target.value)}
              disabled={isDisabled}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="val-dev-time" className="block text-xs font-semibold text-text-main">
              Development time <span aria-hidden="true" className="text-accent-primary">*</span>
            </label>
            <Input
              id="val-dev-time"
              placeholder="e.g. 2 weeks or 48 hours"
              value={input.developmentTime}
              onChange={(e) => onChangeField("developmentTime", e.target.value)}
              disabled={isDisabled}
              required
            />
          </div>
        </div>
      </section>

      <ValidatorOptionalFields
        input={input}
        profileSkills={profileSkills}
        isDisabled={isDisabled}
        onChangeField={onChangeField}
      />
    </>
  );
}
