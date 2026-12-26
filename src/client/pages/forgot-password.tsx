/**
 * @fileoverview Forgot-password route: requests a reset link for an account email.
 */

import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { z } from 'zod';
import { toast } from 'sonner';

import { AuthPageShell } from '@/components/auth/AuthPageShell';
import { AuthField, INPUT_CLASS, LinkUnderline, SUBMIT_BTN_CLS } from '@/components/auth/AuthShared';
import { EASING_STANDARD } from '@/components/landing/types';
import { forgotPassword } from '@/api/auth';

const ForgotPasswordSchema = z.object({
  email: z.email('Please enter a valid email address'),
});

type ForgotPasswordPayload = z.infer<typeof ForgotPasswordSchema>;

/**
 * Renders the forgot-password request form and its confirmation state.
 *
 * @returns The forgot-password route element.
 */
export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordPayload>({ resolver: zodResolver(ForgotPasswordSchema) });

  /**
   * Requests a reset link and switches to the confirmation state on success.
   *
   * @param data - Validated email payload.
   * @returns Nothing.
   */
  const onSubmit = async (data: ForgotPasswordPayload) => {
    setIsPending(true);
    try {
      await forgotPassword(data.email);
      setSent(true);
      toast.success('Reset link sent if the account exists.');
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsPending(false);
    }
  };

  if (sent) {
    return (
      <AuthPageShell
        eyebrow="[ 02 — Check Your Inbox ]"
        title="Link on its way"
        subtitle="If an account with that email exists, we have sent a password reset link."
      >
        <motion.button
          type="button"
          onClick={() => navigate('/login')}
          whileTap={{ scale: 0.97 }}
          className={SUBMIT_BTN_CLS}
        >
          [ Back to Login ]
        </motion.button>
      </AuthPageShell>
    );
  }

  return (
    <AuthPageShell
      eyebrow="[ 02 — Reset Access ]"
      title="Forgot password?"
      subtitle="Enter your email and we will send you a reset link."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <AuthField label="Email" htmlFor="forgot-email" error={errors.email?.message} index={0}>
          <input
            {...register('email')}
            id="forgot-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className={INPUT_CLASS}
          />
        </AuthField>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4, ease: EASING_STANDARD }}
          className="space-y-4 pt-2"
        >
          <motion.button
            type="submit"
            disabled={isPending}
            whileTap={isPending ? {} : { scale: 0.97 }}
            className={SUBMIT_BTN_CLS}
          >
            {isPending ? 'Sending…' : '[ Send Reset Link ]'}
          </motion.button>

          <p className="text-center text-sm text-[#616161]">
            Remember your password?{' '}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="group relative text-[#121212]"
            >
              [ Login ]
              <LinkUnderline />
            </button>
          </p>
        </motion.div>
      </form>
    </AuthPageShell>
  );
}
