/**
 * @fileoverview Mandatory post-registration plan-choice page.
 */

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'framer-motion';

import { TopNavBar } from '@/components/layout/TopNavBar';
import { TenureWordmark } from '@/components/landing/TenureWordmark';
import { EASING_SMOOTH, EASING_STANDARD } from '@/components/landing/types';
import { PlanCard } from '@/components/PlanCard';
import { useAuth, useCompletePlanChoice } from '@/hooks/useAuth';
import { useCreateCheckoutSession, useSubscriptionStatus } from '@/hooks/useCheckout';
import { UserRole } from '@/models/auth';

/**
 * Standalone plan-choice route shown once per account, immediately after
 * registration.
 */
export default function ChoosePlanPage() {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  // This route has no guest mode
  useEffect(() => {
    if (!isLoading && !user) navigate('/login', { replace: true });
  }, [isLoading, user, navigate]);
  const { data: subscription } = useSubscriptionStatus(!!user);
  const { mutate: checkout, isPending: isCheckoutLoading } = useCreateCheckoutSession();
  const { mutate: completePlanChoice, isPending: isCompleting } = useCompletePlanChoice();
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [hoveredCard, setHoveredCard] = useState<'free' | 'pro' | null>(null);

  if (isLoading || !user) {
    return <p className="text-smoke p-8 text-sm">Loading…</p>;
  }

  const isApplicant = user?.userRole === UserRole.Applicant;
  const homePath = isApplicant ? '/applicant' : '/company/profile';
  const purchaseType = isApplicant ? 'ApplicantSubscription' : 'CompanySubscription';
  const anyPending = isCheckoutLoading || isCompleting;

  /** Starts Stripe checkout for the Premium plan matching the user's role. */
  function handleUpgrade() {
    setCheckoutError(null);
    checkout(
      { purchaseType },
      {
        onError: err => {
          setCheckoutError(
            err instanceof Error ? err.message : 'Failed to start checkout. Please try again.',
          );
        },
      },
    );
  }

  /** Marks the plan-choice gate as seen and routes to the role's home. */
  function handleContinueFree() {
    completePlanChoice(undefined, {
      onSuccess: () => navigate(homePath, { replace: true }),
    });
  }

  const freeTitle = isApplicant ? '6-Month Free Trial' : 'Free';
  const freeFeatures = isApplicant
    ? [
        'Everything in Premium',
        'No credit card required',
      ]
    : ['Job posting management', 'Applicant pipeline view'];
  const proFeatures = isApplicant
    ? ['AI-generated company summaries', 'Unlimited role comparisons', 'Premium applicant badge']
    : ['Advanced analytics dashboard', 'Dedicated account support'];
  const freeSubtitle = isApplicant
    ? 'Full access to company intelligence, AI summaries, and unlimited comparisons.'
    : 'Manage postings and your applicant pipeline.';
  const proSubtitle = isApplicant
    ? 'Paid billing only after your 6-month free trial ends.'
    : 'Everything you need to hire top talent, faster.';

  return (
    <div className="bg-background text-ink flex min-h-dvh flex-col">
      <TopNavBar variant="opaque" />

      <main
        className="flex flex-1 flex-col items-center px-4 pt-12 pb-16"
        style={{ paddingTop: 'calc(var(--nav-height) + 3rem)' }}
      >
        <div className="mb-10 w-full max-w-2xl text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASING_STANDARD }}
            className="text-smoke mb-6 text-[10px] tracking-[0.2em] uppercase"
          >
            [ 02 — Choose Your Plan ]
          </motion.p>

          <TenureWordmark
            className="mb-6 font-serif"
            keyPrefix="choose-plan-wordmark"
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
              fontSize: 'clamp(2.5rem, 5vw, 5rem)',
              fontWeight: 700,
              lineHeight: 1,
            }}
          />

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6, ease: EASING_STANDARD }}
            className="text-smoke text-base"
          >
            {isApplicant
              ? 'Applicants get 6 months of full Premium access for free — no credit card required.'
              : 'Start on Free, or unlock everything with Premium — you can switch anytime.'}
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5, ease: EASING_STANDARD }}
          className="w-full max-w-3xl"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <PlanCard
              title={freeTitle}
              subtitle={freeSubtitle}
              priceLabel="€0"
              priceSubLabel={isApplicant ? 'for 6 months' : 'No credit card required'}
              features={freeFeatures}
              ctaLabel={isApplicant ? 'Start 6-Month Free Trial' : 'Continue with Free'}
              loadingLabel="Continuing…"
              isLoading={isCompleting}
              disabled={anyPending}
              dimmed={hoveredCard === 'pro'}
              onSelect={handleContinueFree}
              onHoverStart={() => setHoveredCard('free')}
              onHoverEnd={() => setHoveredCard(null)}
            />
            <PlanCard
              title={isApplicant ? 'Applicant Premium' : 'Company Premium'}
              subtitle={proSubtitle}
              priceLabel={isApplicant ? '€9' : '€149'}
              priceSubLabel="per month"
              features={proFeatures}
              featured
              ctaLabel={isApplicant ? 'Available after 6-month trial' : 'Subscribe — €149 / month'}
              loadingLabel="Redirecting to Stripe…"
              isLoading={isCheckoutLoading}
              disabled={anyPending || isApplicant}
              dimmed={hoveredCard === 'free'}
              onSelect={handleUpgrade}
              onHoverStart={() => setHoveredCard('pro')}
              onHoverEnd={() => setHoveredCard(null)}
            />
          </div>

          {checkoutError && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700">
              {checkoutError}
            </div>
          )}

          <p className="text-smoke mt-5 text-center text-xs">
            Secure payment via Stripe · Cancel anytime
            {subscription && ' · You can change your plan anytime from the subscription page.'}
          </p>
        </motion.div>
      </main>
    </div>
  );
}
