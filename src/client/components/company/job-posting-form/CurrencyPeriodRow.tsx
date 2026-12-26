/** @fileoverview Currency and salary period select row for the company job posting form. */

import { type Control, type FieldErrors } from 'react-hook-form';
import { SelectField } from '@/components/company/SelectField';
import {
  Currency,
  SalaryPeriod,
  CURRENCY_LABELS,
  SALARY_PERIOD_LABELS,
  type CreateJobPostingFormValues,
} from '@/models/jobPosting';
import { ImportStatusPill } from './ImportStatusPill';

interface CurrencyPeriodRowProps {
  control: Control<CreateJobPostingFormValues>;
  errors: FieldErrors<CreateJobPostingFormValues>;
  disabled: boolean;
  importMetadata?: Record<string, 'parsed' | 'missing'>;
}

const currencyOptions = Object.values(Currency).map(value => ({
  value,
  label: CURRENCY_LABELS[value],
}));

const salaryPeriodOptions = Object.values(SalaryPeriod).map(value => ({
  value,
  label: SALARY_PERIOD_LABELS[value],
}));

/** Renders the currency and salary period selects, disabled until a salary is provided. */
export function CurrencyPeriodRow({ control, errors, disabled, importMetadata }: CurrencyPeriodRowProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <SelectField
        control={control}
        name="currency"
        label={<>Currency <ImportStatusPill status={importMetadata?.currency} /></>}
        options={currencyOptions}
        placeholder="Select currency"
        error={errors.currency?.message}
        disabled={disabled}
      />
      <SelectField
        control={control}
        name="salaryPeriod"
        label={<>Salary Period <ImportStatusPill status={importMetadata?.salaryPeriod} /></>}
        options={salaryPeriodOptions}
        placeholder="Select salary period"
        error={errors.salaryPeriod?.message}
        disabled={disabled}
      />
    </div>
  );
}
