import { useState, useEffect } from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import {
  useSubscriptionStatus,
  useCreateCheckoutSession,
  useCancelSubscription,
  SUBSCRIPTION_STATUS_KEY,
} from '../hooks/useCheckout';
import { getPaymentHistory, type PaymentLedgerEntry } from '../api/payment';
import type { ApplicantProfile } from '../models/applicantProfile';
import { hasManageableSubscription } from '../models/subscription';
import { ApiError } from '../lib/apiClient';
import { ActiveSubscriptionView, UpgradeView, TrialActiveView } from '../components/SubscriptionViews';
import { PaymentHistoryTable } from '../components/PaymentHistoryTable';
export default function ApplicantSubscriptionPage() {
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();
  const profile = user?.profile as ApplicantProfile | undefined;
  const queryClient = useQueryClient();

  const { data: subscription, isLoading: isSubLoading } = useSubscriptionStatus();
  const { mutate: checkout, isPending: isCheckoutLoading } = useCreateCheckoutSession();
  const { mutate: cancelSub, isPending: isCancelling } = useCancelSubscription();

  const [payments, setPayments] = useState<PaymentLedgerEntry[]>([]);
  const [isPaymentsLoading, setIsPaymentsLoading] = useState(true);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    getPaymentHistory()
      .then(data => {
        setPayments(data);
        setIsPaymentsLoading(false);
      })
      .catch(() => {
        setIsPaymentsLoading(false);
      });
  }, []);

  const canManageSubscription = hasManageableSubscription(subscription);
  const isTrialActive =
    !!subscription?.trialEndsAt && new Date(subscription.trialEndsAt).getTime() > Date.now();
  const hasUsedTrial =
    !!subscription?.trialEndsAt && new Date(subscription.trialEndsAt).getTime() <= Date.now();

  function handleCheckout() {
    setCheckoutError(null);

    checkout(
      {
        purchaseType: 'ApplicantSubscription',
      },
      {
        onError: err => {
          // A stale cache can let the user click Subscribe while the Backend
          // already sees an active subscription.
          if (err instanceof ApiError && err.code === 'ALREADY_SUBSCRIBED') {
            queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_STATUS_KEY });
            return;
          }
          setCheckoutError(
            err instanceof Error ? err.message : 'Failed to start checkout. Please try again.',
          );
        },
      },
    );
  }

  function handleCancel() {
    cancelSub(undefined, {
      onError: err => {
        setCheckoutError(err instanceof Error ? err.message : 'Failed to cancel subscription.');
      },
    });
  }

  if (!user || !profile) {
    return (
      <div className="mx-auto w-full max-w-6xl px-6">
        <p className="text-sm text-[#616161]">Loading…</p>
      </div>
    );
  }

  const applicantFeatures = [
    'AI-generated Company Summaries',
    'Unlimited role comparisons',
    'Unlimited Kanban application tracker',
  ];

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.08 } },
  };
  const item: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 14 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 pb-12"
    >
      {/* Page header */}
      <motion.div variants={item}>
        <p className="font-display mb-2 text-xs tracking-widest text-[#616161] uppercase">
          [ Subscription ]
        </p>
        <h1 className="font-serif text-2xl font-bold text-[#121212]">Subscription &amp; Billing</h1>
        <p className="mt-1 text-sm text-[#616161]">
          Manage your Premium applicant plan and payment settings.
        </p>
      </motion.div>

      {/* Content */}
      <motion.div variants={item}>
        {isSubLoading ? (
          <p className="text-sm text-[#616161]">Loading subscription…</p>
        ) : canManageSubscription && subscription ? (
          <ActiveSubscriptionView
            subscription={subscription}
            onCancel={handleCancel}
            isCancelling={isCancelling}
            priceLabel="€9"
            planDescription="Full access to premium search features, application metrics, and priority sorting."
          />
        ) : isTrialActive && subscription ? (
          <TrialActiveView subscription={subscription} />
        ) : (
          <UpgradeView
            onCheckout={handleCheckout}
            isLoading={isCheckoutLoading}
            error={checkoutError}
            title="Applicant Premium Plan"
            subtitle={
              hasUsedTrial
                ? 'Your 6-month free trial has ended. Subscribe to retain Premium access.'
                : 'Subscribe to unlock all company intelligence and unlimited role comparisons.'
            }
            priceLabel="€9"
            priceSubLabel="per month"
            buttonLabel="Subscribe — €9 / month"
            features={applicantFeatures}
          />
        )}
      </motion.div>

      <motion.div variants={item}>
        <h2 className="font-display mb-4 text-base font-semibold text-[#121212]">
          Payment History
        </h2>
        <PaymentHistoryTable payments={payments} isLoading={isPaymentsLoading} />
      </motion.div>
    </motion.div>
  );
}
