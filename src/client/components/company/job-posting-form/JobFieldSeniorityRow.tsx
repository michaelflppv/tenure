/** @fileoverview Job field and seniority level select row for the company job posting form. */

import { type Control, type FieldErrors } from 'react-hook-form';
import { SelectField } from '@/components/company/SelectField';
import {
  JobField,
  SeniorityLevel,
  JOB_FIELD_LABELS,
  SENIORITY_LEVEL_LABELS,
  type CreateJobPostingFormValues,
} from '@/models/jobPosting';
import { ImportStatusPill } from './ImportStatusPill';

interface JobFieldSeniorityRowProps {
  control: Control<CreateJobPostingFormValues>;
  errors: FieldErrors<CreateJobPostingFormValues>;
  importMetadata?: Record<string, 'parsed' | 'missing'>;
}

const jobFieldOptions = Object.values(JobField).map(value => ({
  value,
  label: JOB_FIELD_LABELS[value],
}));

const seniorityLevelOptions = Object.values(SeniorityLevel).map(value => ({
  value,
  label: SENIORITY_LEVEL_LABELS[value],
}));

/** Renders the job field and seniority level selects side by side. */
export function JobFieldSeniorityRow({ control, errors, importMetadata }: JobFieldSeniorityRowProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <SelectField
        control={control}
        name="jobField"
        label={<>Job Field <ImportStatusPill status={importMetadata?.jobField} /></>}
        options={jobFieldOptions}
        placeholder="Select job field"
        error={errors.jobField?.message}
      />
      <SelectField
        control={control}
        name="seniorityLevel"
        label={<>Seniority Level <ImportStatusPill status={importMetadata?.seniorityLevel} /></>}
        options={seniorityLevelOptions}
        placeholder="Select seniority level"
        error={errors.seniorityLevel?.message}
      />
    </div>
  );
}
