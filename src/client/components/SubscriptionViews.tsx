import { useState } from 'react';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { PlanType, type Subscription } from '../models/subscription';
import { formatDate } from '../utils/formatDate';

// ── Helpers ───────────────────────────────────────────────────────────────────

export function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Active: 'bg-data/10 text-data border-data/20',
    PastDue: 'bg-amber-50 text-amber-700 border-amber-200',
    Cancelled: 'bg-sand text-[#616161] border-border',
    Incomplete: 'bg-orange-50 text-orange-700 border-orange-200',
    Expired: 'bg-red-50 text-red-600 border-red-200',
  };
  return (
    <span
      className={cn(
        'font-display inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide uppercase',
        styles[status] ?? styles.Cancelled,
      )}
    >
      {status}
    </span>
  );
}

const EYEBROW_CLS = 'font-display text-xs tracking-wide text-[#616161] uppercase';

// ── Sub-views ─────────────────────────────────────────────────────────────────

interface ActiveSubscriptionViewProps {
  subscription: Subscription;
  onCancel: () => void;
  isCancelling: boolean;
  priceLabel?: string;
  planDescription?: string;
}

export function ActiveSubscriptionView({
  subscription,
  onCancel,
  isCancelling,
  priceLabel = '€149',
  planDescription,
}: ActiveSubscriptionViewProps) {
  const [confirmCancel, setConfirmCancel] = useState(false);

  const isPremium = subscription.planType === PlanType.Premium;
  const isCancelPending = subscription.cancelAtPeriodEnd;

  const resolvedDescription =
    planDescription ??
    (isPremium
      ? 'Full access to all features.'
      : 'Limited access. Upgrade to Premium to unlock all features.');

  return (
    <div className="flex flex-col gap-6">
      {/* Plan card */}
      <div className="bg-card border-border rounded-lg border">
        {/* Card header */}
        <div className="border-border flex items-start justify-between border-b px-6 py-5">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="font-display text-ink text-lg font-semibold">
                {isPremium ? 'Premium Plan' : 'Free Plan'}
              </h2>
              <StatusPill status={subscription.status} />
            </div>
            <p className="text-smoke mt-1 text-sm">{resolvedDescription}</p>
          </div>
          {isPremium && (
            <div className="text-right">
              <p className="font-serif text-2xl font-bold text-[#3B71CA] tabular-nums">
                {priceLabel}
              </p>
              <p className="text-smoke text-xs">/ month</p>
            </div>
          )}
        </div>

        {/* Billing details */}
        <div className="grid grid-cols-1 divide-y divide-[#e8e8e6] px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="py-4 sm:pr-6">
            <p className={EYEBROW_CLS}>Current period ends</p>
            <p className="text-ink mt-1 text-sm font-medium tabular-nums">
              {formatDate(subscription.currentPeriodEnd)}
            </p>
          </div>
          <div className="py-4 sm:px-6">
            <p className={EYEBROW_CLS}>Member since</p>
            <p className="text-ink mt-1 text-sm font-medium tabular-nums">
              {formatDate(subscription.startDate)}
            </p>
          </div>
          <div className="py-4 sm:pl-6">
            <p className={EYEBROW_CLS}>Auto-renew</p>
            <p className="text-ink mt-1 text-sm font-medium">
              {isCancelPending ? 'Off — cancels at period end' : 'On'}
            </p>
          </div>
        </div>
      </div>

      {/* Cancellation section */}
      {isPremium && !isCancelPending && (
        <div className="bg-card border-border rounded-lg border px-6 py-5">
          <h3 className="font-display text-ink text-sm font-semibold">Cancel subscription</h3>
          <p className="text-smoke mt-1 text-sm">
            Your subscription will remain active until{' '}
            <span className="text-ink font-medium">
              {formatDate(subscription.currentPeriodEnd)}
            </span>
            . After that date your account will revert to the Free plan.
          </p>

          {!confirmCancel ? (
            <button
              id="cancel-subscription-btn"
              type="button"
              onClick={() => setConfirmCancel(true)}
              className={cn(
                'bg-charcoal hover:bg-charcoal/90 mt-4 rounded-full px-3 py-2 text-sm font-medium text-white transition-colors',
                FOCUS_RING_CLS,
              )}
            >
              Cancel subscription
            </button>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <p className="text-smoke text-sm">Are you sure?</p>
              <button
                type="button"
                onClick={() => setConfirmCancel(false)}
                disabled={isCancelling}
                className={cn(
                  'border-border hover:bg-sand hover:text-ink text-smoke rounded-full border px-3 py-2 text-sm font-medium transition-colors disabled:opacity-60',
                  FOCUS_RING_CLS,
                )}
              >
                Keep subscription
              </button>
              <button
                id="confirm-cancel-btn"
                type="button"
                onClick={onCancel}
                disabled={isCancelling}
                className={cn(
                  'bg-charcoal hover:bg-charcoal/90 rounded-full px-3 py-2 text-sm font-medium text-white transition-colors disabled:opacity-60',
                  FOCUS_RING_CLS,
                )}
              >
                {isCancelling ? 'Cancelling…' : 'Yes, cancel'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Already scheduled for cancellation */}
      {isCancelPending && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-5 py-4">
          <p className="font-display text-sm font-semibold text-amber-800">
            Cancellation scheduled
          </p>
          <p className="mt-0.5 text-sm text-amber-700">
            Your subscription is active until{' '}
            <span className="font-semibold">{formatDate(subscription.currentPeriodEnd)}</span>. It
            will not renew after this date.
          </p>
        </div>
      )}
    </div>
  );
}

interface TrialActiveViewProps {
  subscription: Subscription;
  planDescription?: string;
}

export function TrialActiveView({
  subscription,
  planDescription,
}: TrialActiveViewProps) {
  const resolvedDescription =
    planDescription ??
    'Full access to AI-generated summaries, unlimited job comparisons, and company intelligence.';

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-card border-border rounded-lg border">
        <div className="border-border flex items-start justify-between border-b px-6 py-5">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="font-display text-ink text-lg font-semibold">
                6-Month Free Trial
              </h2>
              <span className="font-display inline-flex items-center rounded-full border border-data/20 bg-data/10 px-2.5 py-0.5 text-xs font-medium tracking-wide text-data uppercase">
                Trial Active
              </span>
            </div>
            <p className="text-smoke mt-1 text-sm">{resolvedDescription}</p>
          </div>
          <div className="text-right">
            <p className="font-serif text-2xl font-bold text-[#3B71CA] tabular-nums">
              €0
            </p>
            <p className="text-smoke text-xs">for 6 months</p>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#e8e8e6] px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="py-4 sm:pr-6">
            <p className={EYEBROW_CLS}>Trial Ends</p>
            <p className="text-ink mt-1 text-sm font-medium tabular-nums">
              {formatDate(subscription.trialEndsAt)}
            </p>
          </div>
          <div className="py-4 sm:px-6">
            <p className={EYEBROW_CLS}>Member since</p>
            <p className="text-ink mt-1 text-sm font-medium tabular-nums">
              {formatDate(subscription.startDate)}
            </p>
          </div>
          <div className="py-4 sm:pl-6">
            <p className={EYEBROW_CLS}>Status</p>
            <p className="text-ink mt-1 text-sm font-medium">
              Free Premium Access
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="font-display text-sm font-semibold text-blue-900">
          Trial Period Active
        </p>
        <p className="mt-0.5 text-sm text-blue-700">
          You currently have full access to all Premium features until{' '}
          <span className="font-semibold">{formatDate(subscription.trialEndsAt)}</span>. Paid upgrading will become available once your free trial ends.
        </p>
      </div>
    </div>
  );
}

interface UpgradeViewProps {
  onCheckout: () => void;
  isLoading: boolean;
  error: string | null;
  title?: string;
  subtitle?: string;
  priceLabel?: string;
  priceSubLabel?: string;
  buttonLabel?: string;
  features?: string[];
}

export function UpgradeView({
  onCheckout,
  isLoading,
  error,
  title = 'Premium Plan',
  subtitle = 'Unlock premium features.',
  priceLabel = '€149',
  priceSubLabel = 'per month',
  buttonLabel,
  features = [],
}: UpgradeViewProps) {
  const resolvedButtonLabel = buttonLabel ?? `Subscribe — ${priceLabel} / month`;

  return (
    <div className="mx-auto max-w-2xl">
      {/* Plan card — light editorial */}
      <div className="bg-card border-border overflow-hidden rounded-lg border">
        {/* Header */}
        <div className="border-border flex items-start justify-between border-b px-8 py-7">
          <div>
            <p className="font-display text-xs tracking-widest text-[#3B71CA] uppercase">
              [ Premium ]
            </p>
            <h2 className="font-display text-ink mt-3 text-2xl font-bold">{title}</h2>
            <p className="text-smoke mt-1 text-sm">{subtitle}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-serif text-4xl font-bold text-[#3B71CA] tabular-nums">
              {priceLabel}
            </p>
            <p className="text-smoke text-sm">{priceSubLabel}</p>
          </div>
        </div>

        {/* Features */}
        <div className="px-8 py-6">
          <p className="font-display text-smoke mb-4 text-xs tracking-widest uppercase">
            What's included
          </p>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {features.map(f => (
              <li key={f} className="text-smoke flex items-start gap-2.5 text-sm">
                <span className="mt-2 h-px w-3 shrink-0 bg-[#3B71CA]" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* CTA */}
          <div className="mt-6 flex flex-col gap-3">
            <button
              id="subscribe-btn"
              type="button"
              onClick={onCheckout}
              disabled={isLoading}
              className={cn(
                'bg-charcoal hover:bg-charcoal/90 w-full rounded-full px-4 py-3 text-sm font-semibold text-white transition-colors disabled:opacity-60',
                FOCUS_RING_CLS,
              )}
            >
              {isLoading ? 'Redirecting to Stripe…' : resolvedButtonLabel}
            </button>
            <p className="text-smoke text-center text-xs">
              Secure payment via Stripe · Cancel anytime
            </p>
          </div>
        </div>
      </div>

      {/* Free plan reminder */}
      <div className="bg-card border-border mt-4 rounded-lg border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-ink text-sm font-medium">Free Plan</p>
            <p className="text-smoke text-xs">Your current plan</p>
          </div>
          <span className="text-smoke text-sm tabular-nums">€0 / month</span>
        </div>
      </div>
    </div>
  );
}
