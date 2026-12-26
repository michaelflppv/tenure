/** @fileoverview Reusable company-form select field that wraps Controller, Field, and the shadcn Select. */

import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { FIELD_LABEL_CLS, INPUT_CLS } from './types';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import type { ReactNode } from 'react';

export interface SelectFieldOption {
  value: string;
  label: string;
}

interface SelectFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: ReactNode;
  options: SelectFieldOption[];
  placeholder: string;
  error?: string;
  id?: string;
  requiredMarking?: boolean;
  disabled?: boolean;
}

/**
 * Renders a labelled, validated select bound to a react-hook-form field, encapsulating the
 * Controller plus shadcn Select markup shared across the company job-posting form rows.
 */
export function SelectField<T extends FieldValues>({
  control,
  name,
  label,
  options,
  placeholder,
  error,
  id,
  requiredMarking,
  disabled,
}: SelectFieldProps<T>) {
  const fieldId = id ?? name;
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={fieldId} requiredMarking={requiredMarking} className={FIELD_LABEL_CLS}>
        {label}
      </FieldLabel>
      <Controller
        name={name}
        control={control}
        render={({ field }) => {
          const value = (field.value as string | undefined) ?? '';
          const selected = options.find(option => option.value === value);
          return (
            <Select onValueChange={field.onChange} value={value}>
              <SelectTrigger id={fieldId} disabled={disabled} className={INPUT_CLS}>
                <SelectValue>{value ? (selected?.label ?? value) : placeholder}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {options.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        }}
      />
      <FieldError className="text-red-700">{error}</FieldError>
    </Field>
  );
}
