/** @fileoverview Contract type and work arrangement select row for the company job posting form. */

import { type Control, type FieldErrors } from 'react-hook-form';
import { SelectField } from '@/components/company/SelectField';
import {
  ContractType,
  WorkArrangement,
  CONTRACT_TYPE_LABELS,
  WORK_ARRANGEMENT_LABELS,
  type CreateJobPostingFormValues,
} from '@/models/jobPosting';
import { ImportStatusPill } from './ImportStatusPill';

interface ContractWorkArrangementRowProps {
  control: Control<CreateJobPostingFormValues>;
  errors: FieldErrors<CreateJobPostingFormValues>;
  importMetadata?: Record<string, 'parsed' | 'missing'>;
}

const contractTypeOptions = Object.values(ContractType).map(value => ({
  value,
  label: CONTRACT_TYPE_LABELS[value],
}));

const workArrangementOptions = Object.values(WorkArrangement).map(value => ({
  value,
  label: WORK_ARRANGEMENT_LABELS[value],
}));

/** Renders the contract type and work arrangement selects side by side. */
export function ContractWorkArrangementRow({ control, errors, importMetadata }: ContractWorkArrangementRowProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <SelectField
        control={control}
        name="contractType"
        label={<>Contract Type <ImportStatusPill status={importMetadata?.contractType} /></>}
        options={contractTypeOptions}
        placeholder="Select contract type"
        error={errors.contractType?.message}
        requiredMarking
      />
      <SelectField
        control={control}
        name="workArrangement"
        label={<>Work Arrangement <ImportStatusPill status={importMetadata?.workArrangement} /></>}
        options={workArrangementOptions}
        placeholder="Select work arrangement"
        error={errors.workArrangement?.message}
        requiredMarking
      />
    </div>
  );
}
