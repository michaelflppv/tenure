import { api } from '../lib/apiClient';
import type { Subscription } from '../models/subscription';

// ── Request / response types ──────────────────────────────────────────────────

export interface CreateCheckoutSessionPayload {
  purchaseType: 'CompanySubscription' | 'ApplicantSubscription' | 'JobPromotion';
  jobPostingId?: string;
  promotionDuration?: '14' | '31' | '60';
}

export interface CheckoutSessionResult {
  /** Stripe-hosted Checkout URL the browser should redirect to. */
  url: string;
}

export interface VerifySessionResult {
  status: string;
}

// ── API functions ─────────────────────────────────────────────────────────────

/**
 * Creates a Stripe Checkout Session on the backend and returns the
 * hosted URL. The caller is responsible for redirecting the browser.
 */
export const createCheckoutSession = async (
  payload: CreateCheckoutSessionPayload,
): Promise<CheckoutSessionResult> => {
  const { data } = await api.post<{ data: CheckoutSessionResult }>(
    '/checkout/create-session',
    payload,
  );
  return data;
};

/**
 * Verifies a completed Stripe Checkout Session server-side and triggers
 * order fulfillment. Used with the `SUCCESS_URL` verification strategy.
 *
 * @param sessionId - The `session_id` query param returned by Stripe's redirect.
 */
export const verifyCheckoutSession = async (
  sessionId: string,
): Promise<VerifySessionResult> => {
  const { data } = await api.get<{ data: VerifySessionResult }>(
    `/checkout/verify-session?session_id=${encodeURIComponent(sessionId)}`,
  );
  return data;
};

/**
 * Schedules the company's subscription to cancel at period end.
 */
export const cancelSubscription = async (): Promise<{ message: string }> => {
  const { data } = await api.post<{ data: { message: string } }>(
    '/checkout/cancel-subscription',
    {},
  );
  return data;
};

/**
 * Returns the current CompanySubscription document for the authenticated company.
 */
export const getSubscriptionStatus = async (): Promise<Subscription | null> => {
  const { data } = await api.get<{ data: Subscription | null }>(
    '/checkout/subscription-status',
  );
  return data;
};
