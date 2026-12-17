"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";
import type { ProjectValidatorInput } from "@/lib/project-validator/types";
import { Input } from "@/components/ui/input";
import { ValidatorDomainSelector } from "./ValidatorDomainSelector";

interface ValidatorIdeaFieldsProps {
  input: ProjectValidatorInput;
  errors: Partial<Record<keyof ProjectValidatorInput, string>>;
  showErrors: boolean;
  isDisabled: boolean;
  onChangeField: (field: keyof ProjectValidatorInput, value: string) => void;
  nameInputRef?: React.RefObject<HTMLInputElement | null>;
}

const TEXTAREA_CLASS =
  "flex w-full rounded-lg border border-border-main bg-input-bg px-4 py-2.5 text-sm text-text-main placeholder:text-text-muted transition-colors duration-150 focus:border-accent-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export function ValidatorIdeaFields({
  input,
  errors,
  showErrors,
  isDisabled,
  onChangeField,
  nameInputRef,
}: ValidatorIdeaFieldsProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-bold text-text-main">The idea</h2>
          {(input.sourceIdeaId || input.sourceIdeaTitle) && (
            <span className="inline-flex items-center gap-1 rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-primary">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Imported from Idea Discovery
            </span>
          )}
        </div>
        <span className="text-xs text-text-muted">Required fields</span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="val-project-name" className="text-xs font-semibold text-text-main">
            Project name <span aria-hidden="true" className="text-accent-primary">*</span>
          </label>
          <span className="text-[11px] text-text-muted">{input.projectName.length}/100</span>
        </div>
        <Input
          ref={nameInputRef}
          id="val-project-name"
          placeholder="e.g. Syllabus Gap Finder"
          maxLength={100}
          value={input.projectName}
          onChange={(e) => onChangeField("projectName", e.target.value)}
          disabled={isDisabled}
          required
        />
        {showErrors && errors.projectName && <p className="text-xs text-danger-text">{errors.projectName}</p>}
      </div>

      <ValidatorDomainSelector
        domain={input.domain}
        error={errors.domain}
        showError={showErrors}
        isDisabled={isDisabled}
        onChangeDomain={(val) => onChangeField("domain", val)}
      />

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="val-problem" className="text-xs font-semibold text-text-main">
            Problem statement <span aria-hidden="true" className="text-accent-primary">*</span>
          </label>
          <span className="text-[11px] text-text-muted">{input.problemStatement.length}/2000</span>
        </div>
        <textarea
          id="val-problem"
          rows={2}
          maxLength={2000}
          placeholder="Describe the real problem your users experience (at least 10 chars)..."
          value={input.problemStatement}
          onChange={(e) => onChangeField("problemStatement", e.target.value)}
          disabled={isDisabled}
          required
          className={TEXTAREA_CLASS}
        />
        {showErrors && errors.problemStatement && <p className="text-xs text-danger-text">{errors.problemStatement}</p>}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="val-solution" className="text-xs font-semibold text-text-main">
            Proposed solution <span aria-hidden="true" className="text-accent-primary">*</span>
          </label>
          <span className="text-[11px] text-text-muted">{input.proposedSolution.length}/2000</span>
        </div>
        <textarea
          id="val-solution"
          rows={2}
          maxLength={2000}
          placeholder="Explain what your project builds and how it solves the problem..."
          value={input.proposedSolution}
          onChange={(e) => onChangeField("proposedSolution", e.target.value)}
          disabled={isDisabled}
          required
          className={TEXTAREA_CLASS}
        />
        {showErrors && errors.proposedSolution && <p className="text-xs text-danger-text">{errors.proposedSolution}</p>}
      </div>
    </section>
  );
}
