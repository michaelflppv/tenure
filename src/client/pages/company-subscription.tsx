import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import {
  useSubscriptionStatus,
  useCreateCheckoutSession,
  useCancelSubscription,
  SUBSCRIPTION_STATUS_KEY,
} from '../hooks/useCheckout';
import { getPaymentHistory, type PaymentLedgerEntry } from '../api/payment';
import type { CompanyProfile } from '../models/auth';
import { hasManageableSubscription } from '../models/subscription';
import { ApiError } from '../lib/apiClient';
import { ActiveSubscriptionView, UpgradeView } from '../components/SubscriptionViews';
import { PaymentHistoryTable } from '../components/PaymentHistoryTable';
export default function CompanySubscriptionPage() {
  const { user } = useAuth();
  const profile = user?.profile as CompanyProfile | undefined;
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

  function handleCheckout() {
    setCheckoutError(null);

    checkout(
      {
        purchaseType: 'CompanySubscription',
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

  if (!profile) {
    return <p className="text-smoke text-sm">Loading…</p>;
  }

  const companyFeatures = [
    'Advanced analytics and applicant insights',
    'Dedicated account support',
  ];

  return (
    <div className="flex flex-col">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-ink font-serif text-2xl font-bold">Subscription &amp; Billing</h1>
        <p className="text-smoke mt-1 text-sm">Manage your Premium plan and payment settings.</p>
      </div>

      {/* Content */}
      {isSubLoading ? (
        <p className="text-smoke text-sm">Loading subscription…</p>
      ) : canManageSubscription && subscription ? (
        <ActiveSubscriptionView
          subscription={subscription}
          onCancel={handleCancel}
          isCancelling={isCancelling}
          priceLabel="€149"
          planDescription="Full access to all company features including advanced analytics."
        />
      ) : (
        <UpgradeView
          onCheckout={handleCheckout}
          isLoading={isCheckoutLoading}
          error={checkoutError}
          title="Company Premium Plan"
          subtitle="Everything you need to hire top talent, faster."
          priceLabel="€149"
          priceSubLabel="per month"
          features={companyFeatures}
        />
      )}

      <div className="mt-12">
        <h2 className="font-display text-ink mb-4 text-xl font-bold">Payment History</h2>
        <PaymentHistoryTable payments={payments} isLoading={isPaymentsLoading} />
      </div>
    </div>
  );
}
