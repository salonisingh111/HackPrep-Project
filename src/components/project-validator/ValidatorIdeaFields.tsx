"use client";

import * as React from "react";
import type { ProjectValidatorInput } from "@/lib/project-validator/types";
import { Input } from "@/components/ui/input";

interface ValidatorIdeaFieldsProps {
  input: ProjectValidatorInput;
  isDisabled: boolean;
  onChangeField: (field: keyof ProjectValidatorInput, value: string) => void;
  nameInputRef?: React.RefObject<HTMLInputElement | null>;
}

const TEXTAREA_CLASS =
  "flex w-full rounded-lg border border-border-main bg-input-bg px-4 py-2.5 text-sm text-text-main placeholder:text-text-muted transition-colors duration-150 focus:border-accent-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export function ValidatorIdeaFields({
  input,
  isDisabled,
  onChangeField,
  nameInputRef,
}: ValidatorIdeaFieldsProps) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold text-text-main">The idea</h2>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor="val-project-name" className="block text-xs font-semibold text-text-main">
            Project name
          </label>
          <Input
            ref={nameInputRef}
            id="val-project-name"
            placeholder="Syllabus Gap Finder"
            value={input.projectName}
            onChange={(e) => onChangeField("projectName", e.target.value)}
            disabled={isDisabled}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="val-project-domain" className="block text-xs font-semibold text-text-main">
            Project domain
          </label>
          <Input
            id="val-project-domain"
            placeholder="Education"
            value={input.projectDomain}
            onChange={(e) => onChangeField("projectDomain", e.target.value)}
            disabled={isDisabled}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="val-target-users" className="block text-xs font-semibold text-text-main">
            Target users
          </label>
          <Input
            id="val-target-users"
            placeholder="Undergraduates"
            value={input.targetUsers}
            onChange={(e) => onChangeField("targetUsers", e.target.value)}
            disabled={isDisabled}
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="val-problem" className="block text-xs font-semibold text-text-main">
          Problem statement
        </label>
        <textarea
          id="val-problem"
          rows={2}
          placeholder="Students find gaps in their preparation too late."
          value={input.problemStatement}
          onChange={(e) => onChangeField("problemStatement", e.target.value)}
          disabled={isDisabled}
          required
          className={TEXTAREA_CLASS}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="val-solution" className="block text-xs font-semibold text-text-main">
          Proposed solution
        </label>
        <textarea
          id="val-solution"
          rows={2}
          placeholder="Match notes against the syllabus and list missing topics."
          value={input.proposedSolution}
          onChange={(e) => onChangeField("proposedSolution", e.target.value)}
          disabled={isDisabled}
          required
          className={TEXTAREA_CLASS}
        />
      </div>
    </section>
  );
}
