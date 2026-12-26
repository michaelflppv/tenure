/**
 * @fileoverview Reset-password route: sets a new password from an emailed token.
 */

import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { z } from 'zod';
import { toast } from 'sonner';

import { AuthPageShell } from '@/components/auth/AuthPageShell';
import { AuthField, INPUT_CLASS, SUBMIT_BTN_CLS } from '@/components/auth/AuthShared';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { EASING_STANDARD } from '@/components/landing/types';
import { resetPassword } from '@/api/auth';

const ResetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ResetPasswordPayload = z.infer<typeof ResetPasswordSchema>;

/**
 * Renders the reset-password form, validating the emailed token and new password.
 *
 * @returns The reset-password route element.
 */
export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [isPending, setIsPending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordPayload>({ resolver: zodResolver(ResetPasswordSchema) });

  /**
   * Submits the new password for the token and returns the user to login.
   *
   * @param data - Validated password payload.
   * @returns Nothing.
   */
  const onSubmit = async (data: ResetPasswordPayload) => {
    if (!token) return;
    setIsPending(true);
    try {
      await resetPassword(token, data.password);
      toast.success('Password reset successfully. Please log in.');
      navigate('/login');
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? (err as { message: string }).message
          : 'This reset link is invalid or has expired.';
      toast.error(msg);
    } finally {
      setIsPending(false);
    }
  };

  if (!token) {
    return (
      <AuthPageShell
        eyebrow="[ 02 — Reset Access ]"
        title="Invalid reset link"
        subtitle="This reset link is missing or malformed. Please request a new one."
      >
        <motion.button
          type="button"
          onClick={() => navigate('/forgot-password')}
          whileTap={{ scale: 0.97 }}
          className={SUBMIT_BTN_CLS}
        >
          [ Request New Link ]
        </motion.button>
      </AuthPageShell>
    );
  }

  return (
    <AuthPageShell
      eyebrow="[ 02 — Reset Access ]"
      title="Set new password"
      subtitle="Choose a new password for your account."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <AuthField
          label="New Password"
          htmlFor="reset-password"
          error={errors.password?.message}
          index={0}
        >
          <PasswordInput
            id="reset-password"
            autoComplete="new-password"
            registration={register('password')}
            className={INPUT_CLASS}
          />
        </AuthField>

        <AuthField
          label="Confirm Password"
          htmlFor="reset-confirm-password"
          error={errors.confirmPassword?.message}
          index={1}
        >
          <PasswordInput
            id="reset-confirm-password"
            autoComplete="new-password"
            registration={register('confirmPassword')}
            className={INPUT_CLASS}
          />
        </AuthField>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4, ease: EASING_STANDARD }}
          className="pt-2"
        >
          <motion.button
            type="submit"
            disabled={isPending}
            whileTap={isPending ? {} : { scale: 0.97 }}
            className={SUBMIT_BTN_CLS}
          >
            {isPending ? 'Resetting…' : '[ Reset Password ]'}
          </motion.button>
        </motion.div>
      </form>
    </AuthPageShell>
  );
}
