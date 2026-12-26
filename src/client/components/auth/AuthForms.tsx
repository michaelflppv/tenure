/**
 * @fileoverview Authentication form components for the public login and registration route.
 */

import { useNavigate, useSearchParams } from 'react-router';
import { useForm, useWatch } from 'react-hook-form';
import type { FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { z } from 'zod';

import { useLogin, useRegister } from '@/hooks/useAuth';
import {
  ApplicantRegisterSchema,
  CompanyRegisterSchema,
  LoginSchema,
  RegisterSchema,
  UserRole,
} from '@/models/auth';
import type { LoginPayload } from '@/models/auth';
import { AudienceTabSwitcher } from '@/components/landing/AudienceTabSwitcher';
import { EASING_STANDARD } from '@/components/landing/types';
import { PasswordInput } from './PasswordInput';
import { ApplicantRegistrationFields } from './ApplicantRegistrationFields';
import { CompanyRegistrationFields } from './CompanyRegistrationFields';
import { AuthField, INPUT_CLASS, LinkUnderline, SUBMIT_BTN_CLS } from './AuthShared';

/**
 * Indeterminate progress indicator rendered inside submit buttons while a
 * mutation is pending.
 *
 * @returns The spinner element.
 */
function Spinner() {
  return (
    <motion.span
      className="inline-block h-4 w-4 rounded-full border border-white/50 border-t-transparent"
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
      aria-hidden="true"
    />
  );
}

interface FormProps {
  onSwitchTab: () => void;
}

/**
 * Renders the login form for the authentication route.
 *
 * @param props - Form props.
 * @param props.onSwitchTab - Callback that switches to the registration panel.
 * @returns The login form element.
 */
export function LoginForm({ onSwitchTab }: FormProps) {
  const navigate = useNavigate();
  const { mutate: login, isPending, isError } = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginPayload>({ resolver: zodResolver(LoginSchema) });

  /**
   * Submits login credentials and navigates to the role workspace on success.
   *
   * @param data - Validated login payload.
   * @returns Nothing.
   */
  const onSubmit = (data: LoginPayload) => {
    login(data, {
      onSuccess: user =>
        navigate(user.userRole === UserRole.Applicant ? '/applicant' : '/company/profile'),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <AuthField label="Email" htmlFor="login-email" error={errors.email?.message} index={0}>
        <input
          {...register('email')}
          id="login-email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          className={INPUT_CLASS}
        />
      </AuthField>

      <AuthField
        label="Password"
        htmlFor="login-password"
        error={errors.password?.message}
        index={1}
      >
        <PasswordInput
          id="login-password"
          autoComplete="current-password"
          registration={register('password')}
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
          {isPending ? <Spinner /> : 'Sign In'}
        </motion.button>

        <AnimatePresence>
          {isError && (
            <motion.p
              key="login-error"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              role="alert"
              className="overflow-hidden text-center text-[11px] text-red-600"
            >
              Invalid email or password.
            </motion.p>
          )}
        </AnimatePresence>

        <div className="text-smoke flex items-center justify-between text-sm">
          <span>
            No account yet?{' '}
            <button type="button" onClick={onSwitchTab} className="group text-ink relative">
              Register
              <LinkUnderline />
            </button>
          </span>
          <button
            type="button"
            onClick={() => navigate('/forgot-password')}
            className="group text-ink relative"
          >
            Forgot Password?
            <LinkUnderline />
          </button>
        </div>
      </motion.div>
    </form>
  );
}

/**
 * Renders the registration form for applicant and company sign-up.
 *
 * @param props - Form props.
 * @param props.onSwitchTab - Callback that switches to the login panel.
 * @returns The registration form element.
 */
export function RegisterForm({ onSwitchTab }: FormProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { mutate: registerUser, isPending } = useRegister();

  // Landing CTAs pass ?role=company|applicant; seed the audience tab from it.
  const initialRole =
    searchParams.get('role') === 'company' ? UserRole.Company : UserRole.Applicant;

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<z.infer<typeof RegisterSchema>>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: { userRole: initialRole },
  });

  const role = useWatch({ control, name: 'userRole' }) ?? UserRole.Applicant;
  type ApplicantForm = z.infer<typeof ApplicantRegisterSchema>;
  type CompanyForm = z.infer<typeof CompanyRegisterSchema>;
  const applicantErrors =
    role === UserRole.Applicant ? (errors as FieldErrors<ApplicantForm>) : undefined;
  const companyErrors =
    role === UserRole.Company ? (errors as FieldErrors<CompanyForm>) : undefined;

  /**
   * Submits the role-specific registration payload. Registration signs the
   * account in immediately, so success routes to the mandatory plan-choice
   * step.
   *
   * @param data - Validated registration payload.
   * @returns Nothing.
   */
  const onSubmit = (data: z.infer<typeof RegisterSchema>) => {
    registerUser(data, { onSuccess: () => navigate('/choose-plan') });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASING_STANDARD }}
        className="flex justify-center"
      >
        <AudienceTabSwitcher
          activeTab={role === UserRole.Applicant ? 'applicant' : 'company'}
          onTabChange={tab =>
            setValue('userRole', tab === 'applicant' ? UserRole.Applicant : UserRole.Company)
          }
          layoutId="register-role-indicator"
          activeColor="#121212"
          inactiveColor="#616161"
          indicatorColor="#18181b"
          className="mb-4 self-auto"
        />
      </motion.div>

      <AuthField label="Email" htmlFor="reg-email" error={errors.email?.message} index={1}>
        <input
          {...register('email')}
          id="reg-email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          className={INPUT_CLASS}
        />
      </AuthField>

      <AuthField label="Password" htmlFor="reg-password" error={errors.password?.message} index={2}>
        <PasswordInput
          id="reg-password"
          autoComplete="new-password"
          registration={register('password')}
          className={INPUT_CLASS}
        />
      </AuthField>

      <AnimatePresence mode="wait">
        {role === UserRole.Applicant ? (
          <ApplicantRegistrationFields
            key="applicant-fields"
            register={register}
            errors={applicantErrors}
          />
        ) : (
          <CompanyRegistrationFields
            key="company-fields"
            register={register}
            errors={companyErrors}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.4, ease: EASING_STANDARD }}
        className="space-y-4 pt-2"
      >
        <motion.button
          type="submit"
          disabled={isPending}
          whileTap={isPending ? {} : { scale: 0.97 }}
          className={SUBMIT_BTN_CLS}
        >
          {isPending ? <Spinner /> : 'Create Account'}
        </motion.button>

        <p className="text-smoke text-center text-sm">
          Already a member?{' '}
          <button type="button" onClick={onSwitchTab} className="group text-ink relative">
            Sign In
            <LinkUnderline />
          </button>
        </p>
      </motion.div>
    </form>
  );
}
