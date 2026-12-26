export const PlanType = {
  Free: 'Free',
  Premium: 'Premium',
} as const;
export type PlanType = (typeof PlanType)[keyof typeof PlanType];

export const SubscriptionStatus = {
  Active: 'Active',
  PastDue: 'PastDue',
  Cancelled: 'Cancelled',
  Expired: 'Expired',
  Incomplete: 'Incomplete',
} as const;
export type SubscriptionStatus = (typeof SubscriptionStatus)[keyof typeof SubscriptionStatus];

export interface Subscription {
  id: string;
  userId: string;
  planType: PlanType;
  status: SubscriptionStatus;
  startDate: string;
  endDate?: string;
  paymentReference?: string;
  stripeSubscriptionId?: string;
  stripePriceId?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
  trialEndsAt?: string;
}

export interface CompanySubscription extends Subscription {
  contractReference?: string;
}

/**
 * Shared check for whether a subscription grants active Premium access:
 * either an active 6-month trial or a paid Premium plan in Active/PastDue status.
 */
export function isPremiumActive(subscription: Subscription | null | undefined): boolean {
  if (!subscription) return false;

  if (subscription.trialEndsAt && new Date(subscription.trialEndsAt).getTime() > Date.now()) {
    return true;
  }

  if (
    subscription.planType !== PlanType.Premium ||
    (subscription.status !== SubscriptionStatus.Active &&
      subscription.status !== SubscriptionStatus.PastDue)
  ) {
    return false;
  }
  if (
    subscription.cancelAtPeriodEnd &&
    subscription.currentPeriodEnd &&
    new Date(subscription.currentPeriodEnd).getTime() <= Date.now()
  ) {
    return false;
  }
  return true;
}

/**
 * Whether the subscription is backed by a real Stripe subscription that the
 * Backend can act on, i.e. it is Premium-active AND carries a
 * `stripeSubscriptionId`.
 */
export function hasManageableSubscription(subscription: Subscription | null | undefined): boolean {
  return isPremiumActive(subscription) && !!subscription?.stripeSubscriptionId;
}
