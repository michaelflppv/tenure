/** @fileoverview Title and location input row for the company job posting form. */

import { Controller, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { FIELD_LABEL_CLS, INPUT_CLS } from '@/components/company/types';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { LocationAutocompleteInput } from '@/components/location/LocationAutocompleteInput';
import { type CreateJobPostingFormValues } from '@/models/jobPosting';
import { ImportStatusPill } from './ImportStatusPill';

interface TitleLocationRowProps {
  register: UseFormRegister<CreateJobPostingFormValues>;
  control: Control<CreateJobPostingFormValues>;
  errors: FieldErrors<CreateJobPostingFormValues>;
  importMetadata?: Record<string, 'parsed' | 'missing'>;
}

/** Renders the title text input and the search-backed location field side by side. */
export function TitleLocationRow({ register, control, errors, importMetadata }: TitleLocationRowProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Field data-invalid={!!errors.title}>
        <FieldLabel htmlFor="title" requiredMarking className={FIELD_LABEL_CLS}>
          Title <ImportStatusPill status={importMetadata?.title} />
        </FieldLabel>
        <input {...register('title')} id="title" className={INPUT_CLS} />
        <FieldError className="text-red-700">{errors.title?.message}</FieldError>
      </Field>
      <Field data-invalid={!!errors.location}>
        <FieldLabel htmlFor="location" requiredMarking className={FIELD_LABEL_CLS}>
          Location <ImportStatusPill status={importMetadata?.location} />
        </FieldLabel>
        <Controller
          name="location"
          control={control}
          render={({ field }) => (
            <LocationAutocompleteInput
              id="location"
              value={field.value}
              onChange={field.onChange}
              inputClassName={cn(INPUT_CLS, 'pr-9')}
            />
          )}
        />
        <FieldError className="text-red-700">{errors.location?.message}</FieldError>
      </Field>
    </div>
  );
}
