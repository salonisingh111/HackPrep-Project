"use client";

import type { ProjectValidationReport } from "@/lib/project-validator/types";
import { ValidatorFeaturesSection } from "./ValidatorFeaturesSection";
import { ValidatorSkillsSection } from "./ValidatorSkillsSection";

interface ValidatorSectionThreeFourProps {
  report: ProjectValidationReport;
  enteredTeamSkills: string[];
  isReadOnly?: boolean;
  isFeaturesHighlighted?: boolean;
  onMoveFeatureToOptional?: (title: string) => void;
  onSaveTeamSkills?: (skills: string[]) => void;
}

export function ValidatorSectionThreeFour({
  report,
  enteredTeamSkills,
  isReadOnly = false,
  isFeaturesHighlighted = false,
  onMoveFeatureToOptional,
  onSaveTeamSkills,
}: ValidatorSectionThreeFourProps) {
  return (
    <>
      <ValidatorFeaturesSection
        features={report.features}
        isReadOnly={isReadOnly}
        isHighlighted={isFeaturesHighlighted}
        onMoveToOptional={onMoveFeatureToOptional}
      />
      <ValidatorSkillsSection
        skills={report.skills}
        enteredTeamSkills={enteredTeamSkills}
        isReadOnly={isReadOnly}
        onSaveTeamSkills={onSaveTeamSkills}
      />
    </>
  );
}
