/** @fileoverview Minimum and maximum salary input row for the company job posting form. */

import { type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { FIELD_LABEL_CLS, INPUT_CLS } from '@/components/company/types';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { type CreateJobPostingFormValues } from '@/models/jobPosting';
import { ImportStatusPill } from './ImportStatusPill';

interface SalaryRangeRowProps {
  register: UseFormRegister<CreateJobPostingFormValues>;
  errors: FieldErrors<CreateJobPostingFormValues>;
  importMetadata?: Record<string, 'parsed' | 'missing'>;
}

/** Renders the minimum and maximum salary number inputs side by side. */
export function SalaryRangeRow({ register, errors, importMetadata }: SalaryRangeRowProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Field data-invalid={!!errors.salaryMin}>
        <FieldLabel htmlFor="salaryMin" className={FIELD_LABEL_CLS}>
          Salary Min <ImportStatusPill status={importMetadata?.salaryMin} />
        </FieldLabel>
        <input
          {...register('salaryMin')}
          id="salaryMin"
          type="number"
          min={0}
          className={INPUT_CLS}
        />
        <FieldError className="text-red-700">{errors.salaryMin?.message}</FieldError>
      </Field>
      <Field data-invalid={!!errors.salaryMax}>
        <FieldLabel htmlFor="salaryMax" className={FIELD_LABEL_CLS}>
          Salary Max <ImportStatusPill status={importMetadata?.salaryMax} />
        </FieldLabel>
        <input
          {...register('salaryMax')}
          id="salaryMax"
          type="number"
          min={0}
          className={INPUT_CLS}
        />
        <FieldError className="text-red-700">{errors.salaryMax?.message}</FieldError>
      </Field>
    </div>
  );
}
