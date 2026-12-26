import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCheckoutSession,
  verifyCheckoutSession,
  cancelSubscription,
  getSubscriptionStatus,
  type CreateCheckoutSessionPayload,
} from '../api/checkout';

// ── Query keys ────────────────────────────────────────────────────────────────

export const SUBSCRIPTION_STATUS_KEY = ['subscription-status'] as const;

// ── Hooks ─────────────────────────────────────────────────────────────────────

/**
 * Creates a Stripe Checkout Session and immediately redirects the browser to
 * the Stripe-hosted payment page. The component does not need to handle the
 * redirect manually — `onSuccess` does it.
 *
 * @example
 * const { mutate: checkout, isPending } = useCreateCheckoutSession();
 * checkout({ priceId: 'price_xxx', purchaseType: 'CompanySubscription' });
 */
export function useCreateCheckoutSession() {
  return useMutation({
    mutationFn: (payload: CreateCheckoutSessionPayload) => createCheckoutSession(payload),
    onSuccess: (data) => {
      // Redirect to the Stripe-hosted checkout page.
      window.location.href = data.url;
    },
  });
}

/**
 * Verifies a Stripe Checkout Session with the backend and triggers order
 * fulfillment. Only runs when a non-null `sessionId` is provided, making it
 * safe to mount unconditionally on the success page.
 *
 * Used exclusively with the `SUCCESS_URL` verification strategy.
 *
 * @param sessionId - The `session_id` from the URL search params, or `null`.
 */
export function useVerifySession(sessionId: string | null) {
  return useQuery({
    queryKey: ['verify-session', sessionId],
    queryFn: () => verifyCheckoutSession(sessionId!),
    enabled: !!sessionId,
    retry: 2,
    // Never refetch — a session is verified exactly once.
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

/**
 * Fetches the current subscription document for the authenticated user.
 * Returns `null` if no subscription exists yet.
 */
export function useSubscriptionStatus(enabled = true) {
  return useQuery({
    queryKey: SUBSCRIPTION_STATUS_KEY,
    queryFn: getSubscriptionStatus,
    staleTime: 1000 * 60 * 5,
    enabled,
  });
}

/**
 * Derives whether the current user has completed the mandatory
 * post-registration plan-choice step, from whether a Subscription exists for
 * them.
 *
 * @param enabled - Pass `false` for guests/unauthenticated callers so the
 *   underlying query doesn't fire (and 401) before a user is known.
 */
export function useHasCompletedPlanChoice(enabled = true) {
  const { data: subscription, isLoading } = useSubscriptionStatus(enabled);
  return { hasCompletedPlanChoice: !!subscription, isLoading };
}

/**
 * Schedules the company's active subscription to cancel at the end of the
 * current billing period. Invalidates the subscription status cache on success
 * so any displayed subscription state refreshes automatically.
 */
export function useCancelSubscription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelSubscription,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_STATUS_KEY });
    },
  });
}
