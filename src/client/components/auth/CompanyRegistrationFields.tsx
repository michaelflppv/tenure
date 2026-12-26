/** @fileoverview Company-only fields for the registration form's role-specific section. */

import { motion } from 'framer-motion';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import type { z } from 'zod';

import { EASING_STANDARD } from '@/components/landing/types';
import type { CompanyRegisterSchema, RegisterPayload } from '@/models/auth';
import { AuthField, INPUT_CLASS } from './AuthShared';

type CompanyForm = z.infer<typeof CompanyRegisterSchema>;

interface CompanyRegistrationFieldsProps {
  register: UseFormRegister<RegisterPayload>;
  errors: FieldErrors<CompanyForm> | undefined;
}

/**
 * Renders the company name and industry fields shown when registering as a company.
 *
 * @param props - Field props.
 * @param props.register - React Hook Form registrar for the registration payload.
 * @param props.errors - Company-specific validation errors, if present.
 * @returns The animated company field group.
 */
export function CompanyRegistrationFields({ register, errors }: CompanyRegistrationFieldsProps) {
  return (
    <motion.div
      key="company-fields"
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      transition={{ duration: 0.18, ease: EASING_STANDARD }}
      className="space-y-5"
    >
      <AuthField
        label="Company Name"
        htmlFor="reg-companyName"
        error={errors?.companyName?.message}
        index={0}
      >
        <input
          {...register('companyName')}
          id="reg-companyName"
          placeholder="Acme Corp"
          autoComplete="organization"
          className={INPUT_CLASS}
        />
      </AuthField>
      <AuthField
        label="Industry"
        htmlFor="reg-industry"
        error={errors?.industry?.message}
        index={1}
      >
        <input
          {...register('industry')}
          id="reg-industry"
          placeholder="Technology"
          className={INPUT_CLASS}
        />
      </AuthField>
    </motion.div>
  );
}
