/** @fileoverview Applicant-only fields for the registration form's role-specific section. */

import { motion } from 'framer-motion';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import type { z } from 'zod';

import { EASING_STANDARD } from '@/components/landing/types';
import type { ApplicantRegisterSchema, RegisterPayload } from '@/models/auth';
import { AuthField, INPUT_CLASS } from './AuthShared';

type ApplicantForm = z.infer<typeof ApplicantRegisterSchema>;

interface ApplicantRegistrationFieldsProps {
  register: UseFormRegister<RegisterPayload>;
  errors: FieldErrors<ApplicantForm> | undefined;
}

/**
 * Renders the first and last name fields shown when registering as an applicant.
 *
 * @param props - Field props.
 * @param props.register - React Hook Form registrar for the registration payload.
 * @param props.errors - Applicant-specific validation errors, if present.
 * @returns The animated applicant field group.
 */
export function ApplicantRegistrationFields({
  register,
  errors,
}: ApplicantRegistrationFieldsProps) {
  return (
    <motion.div
      key="applicant-fields"
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      transition={{ duration: 0.18, ease: EASING_STANDARD }}
      className="space-y-5"
    >
      <AuthField
        label="First Name"
        htmlFor="reg-firstName"
        error={errors?.firstName?.message}
        index={0}
      >
        <input
          {...register('firstName')}
          id="reg-firstName"
          placeholder="Alex"
          autoComplete="given-name"
          className={INPUT_CLASS}
        />
      </AuthField>
      <AuthField
        label="Last Name"
        htmlFor="reg-lastName"
        error={errors?.lastName?.message}
        index={1}
      >
        <input
          {...register('lastName')}
          id="reg-lastName"
          placeholder="Johnson"
          autoComplete="family-name"
          className={INPUT_CLASS}
        />
      </AuthField>
    </motion.div>
  );
}
