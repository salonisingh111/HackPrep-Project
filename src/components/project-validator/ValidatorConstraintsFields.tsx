"use client";

import * as React from "react";
import { DISCOVERY_DURATIONS, DISCOVERY_TEAM_SIZES } from "@/lib/idea-discovery/types";
import type { ProjectValidatorInput } from "@/lib/project-validator/types";
import { Input } from "@/components/ui/input";
import { ValidatorOptionalFields } from "./ValidatorOptionalFields";

interface ValidatorConstraintsFieldsProps {
  input: ProjectValidatorInput;
  errors: Partial<Record<keyof ProjectValidatorInput, string>>;
  showErrors: boolean;
  profileSkills: string[];
  isDisabled: boolean;
  focusField?: keyof ProjectValidatorInput | null;
  onChangeField: (field: keyof ProjectValidatorInput, value: string | string[]) => void;
}

const SELECT_CLASS =
  "flex min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3.5 py-2 text-sm text-text-main transition-colors duration-150 focus:border-accent-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export function ValidatorConstraintsFields({
  input,
  errors,
  showErrors,
  profileSkills,
  isDisabled,
  focusField,
  onChangeField,
}: ValidatorConstraintsFieldsProps) {
  const isPresetDur = (DISCOVERY_DURATIONS as readonly string[]).includes(input.developmentTime) && input.developmentTime !== "Custom";
  const [isCustom, setIsCustom] = React.useState(Boolean(input.developmentTime) && !isPresetDur);
  const [customAmt, setCustomAmt] = React.useState("36");
  const [customUnit, setCustomUnit] = React.useState<"hours" | "days" | "weeks">("hours");

  React.useEffect(() => {
    const val = input.developmentTime.trim();
    if (val && !(DISCOVERY_DURATIONS as readonly string[]).includes(val)) {
      setIsCustom(true);
      const m = val.match(/^(\d+)\s*(hours?|days?|weeks?)/i);
      if (m) {
        setCustomAmt(m[1]);
        const u = m[2].toLowerCase();
        setCustomUnit(u.startsWith("h") ? "hours" : u.startsWith("w") ? "weeks" : "days");
      }
    }
  }, [input.developmentTime]);

  const applyCustom = (amt: string, unit: "hours" | "days" | "weeks") => {
    const n = Math.max(1, Math.round(Number(amt) || 0));
    onChangeField("developmentTime", n > 0 ? `${n} ${unit}` : "");
  };

  return (
    <>
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-text-main">Your constraints</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="val-team-size" className="block text-xs font-semibold text-text-main">
              Team size <span aria-hidden="true" className="text-accent-primary">*</span>
            </label>
            <select id="val-team-size" value={input.teamSize} onChange={(e) => onChangeField("teamSize", e.target.value)} disabled={isDisabled} className={SELECT_CLASS}>
              <option value="">Select team size...</option>
              {DISCOVERY_TEAM_SIZES.map((sz) => <option key={sz} value={sz}>{sz}</option>)}
              {input.teamSize && !(DISCOVERY_TEAM_SIZES as readonly string[]).includes(input.teamSize) && (
                <option value={input.teamSize}>{input.teamSize}</option>
              )}
            </select>
            {showErrors && errors.teamSize && <p className="text-xs text-danger-text">{errors.teamSize}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="val-dev-time" className="block text-xs font-semibold text-text-main">
              Development time <span aria-hidden="true" className="text-accent-primary">*</span>
            </label>
            <select
              id="val-dev-time"
              value={isCustom ? "Custom" : input.developmentTime}
              onChange={(e) => {
                if (e.target.value === "Custom") { setIsCustom(true); applyCustom(customAmt, customUnit); }
                else { setIsCustom(false); onChangeField("developmentTime", e.target.value); }
              }}
              disabled={isDisabled}
              className={SELECT_CLASS}
            >
              <option value="">Select available time...</option>
              {DISCOVERY_DURATIONS.map((dur) => <option key={dur} value={dur}>{dur}</option>)}
            </select>

            {isCustom && (
              <div className="mt-2 flex items-center gap-2">
                <Input type="number" min={1} max={365} aria-label="Custom time amount" value={customAmt} onChange={(e) => { setCustomAmt(e.target.value); applyCustom(e.target.value, customUnit); }} disabled={isDisabled} />
                <select aria-label="Custom time unit" value={customUnit} onChange={(e) => { const u = e.target.value as "hours" | "days" | "weeks"; setCustomUnit(u); applyCustom(customAmt, u); }} disabled={isDisabled} className={SELECT_CLASS}>
                  <option value="hours">Hours</option>
                  <option value="days">Days</option>
                  <option value="weeks">Weeks</option>
                </select>
              </div>
            )}
            {showErrors && errors.developmentTime && <p className="text-xs text-danger-text">{errors.developmentTime}</p>}
          </div>
        </div>
      </section>

      <ValidatorOptionalFields input={input} profileSkills={profileSkills} isDisabled={isDisabled} focusField={focusField} onChangeField={onChangeField} />
    </>
  );
}
