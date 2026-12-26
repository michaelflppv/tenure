/**
 * @fileoverview Unified auth page for /login and /register routes.
 */

import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';

import { TopNavBar } from '@/components/layout/TopNavBar';
import { LoginForm, RegisterForm } from '@/components/auth/AuthForms';
import { TenureWordmark } from '@/components/landing/TenureWordmark';
import { AuthTab, EASING_SMOOTH, EASING_STANDARD } from '@/components/landing/types';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/models/auth';

interface AuthPageProps {
  defaultTab: AuthTab;
}

/**
 * Unified authentication page for TENURE.
 *
 * @param props - Authentication page props.
 * @param props.defaultTab - Tab selected by the current route.
 * @returns The authentication route element.
 */
export default function AuthPage({ defaultTab }: AuthPageProps) {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && user) {
      navigate(user.userRole === UserRole.Applicant ? '/applicant' : '/company/profile', {
        replace: true,
      });
    }
  }, [user, isLoading, navigate]);

  /**
   * Navigates between the login and registration routes.
   *
   * @param tab - Target authentication tab.
   * @returns Nothing.
   */
  const switchTab = (tab: AuthTab) => {
    navigate(tab === 'login' ? '/login' : '/register', { replace: true });
  };

  return (
    <div className="bg-background text-ink flex min-h-dvh flex-col">
      <TopNavBar variant="opaque" />

      <main
        className="flex flex-1 flex-col items-center justify-center px-4 pb-16"
        style={{ paddingTop: 'calc(var(--nav-height) + 3rem)' }}
      >
        <div className="mb-12 w-full max-w-2xl text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASING_STANDARD }}
            className="text-smoke mb-6 text-[10px] tracking-[0.2em] uppercase"
          >
            [ 01 — Get Started ]
          </motion.p>

          <TenureWordmark
            className="mb-6 font-serif whitespace-nowrap"
            keyPrefix="auth-wordmark"
            getCharMotionProps={(_, index) => ({
              initial: { opacity: 0, y: 16, color: '#18181b' },
              animate: { opacity: 1, y: 0, color: '#121212' },
              transition: {
                delay: 0.1 + index * 0.06,
                duration: 1.3,
                ease: EASING_SMOOTH,
              },
            })}
            charStyle={{
              display: 'inline-block',
              fontSize: 'clamp(3.5rem, 7vw, 6.5rem)',
              fontWeight: 700,
              lineHeight: 1,
            }}
          />

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.6, ease: EASING_STANDARD }}
            className="text-smoke text-base"
          >
            Track every application. Map every stage.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5, ease: EASING_STANDARD }}
          className="border-border w-full max-w-115 rounded-lg border bg-white p-8"
        >
          <div className="mb-8">
            <div className="flex justify-center gap-8">
              {Object.values(AuthTab).map(tab => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => switchTab(tab)}
                  className="font-display relative border-0 bg-transparent pb-2.5 text-[0.7rem] tracking-[0.15em] uppercase transition-colors"
                  style={{ color: defaultTab === tab ? '#121212' : '#616161' }}
                >
                  {tab === 'login' ? '[ Login ]' : '[ Register ]'}
                  {defaultTab === tab && (
                    <motion.div
                      layoutId="auth-tab-indicator"
                      className="bg-charcoal absolute right-0 bottom-0 left-0 h-px"
                      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                    />
                  )}
                </button>
              ))}
            </div>
            <div className="bg-background h-px" />
          </div>

          <div className="w-full">
            <AnimatePresence mode="wait">
              {defaultTab === 'login' ? (
                <motion.div
                  key="login-panel"
                  initial={{ x: 16, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -16, opacity: 0 }}
                  transition={{ duration: 0.22, ease: EASING_STANDARD }}
                >
                  <LoginForm onSwitchTab={() => switchTab('register')} />
                </motion.div>
              ) : (
                <motion.div
                  key="register-panel"
                  initial={{ x: 16, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -16, opacity: 0 }}
                  transition={{ duration: 0.22, ease: EASING_STANDARD }}
                >
                  <RegisterForm onSwitchTab={() => switchTab('login')} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
