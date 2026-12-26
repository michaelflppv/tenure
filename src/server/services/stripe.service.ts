/**
 * @fileoverview Core Stripe integration service.
 *
 * Owns all Stripe API calls and the unified order-fulfillment logic. No
 * controller or route file should import the Stripe SDK directly — all
 * Stripe interactions flow through the exported functions here so that the
 * API surface stays testable and the business rules stay in one place.
 *
 * Key responsibilities:
 *  - Lazy Stripe Customer creation tied to a {@link CompanyProfile}.
 *  - Stripe Checkout Session creation for subscriptions and promotions.
 *  - Unified {@link fulfillOrder} that updates the database after a
 *    successful payment, guarded by an idempotency check.
 *  - Dual verification ingestion:
 *    {@link verifyAndFulfillSession} (SUCCESS_URL strategy) and
 *    {@link handleSubscriptionEvent} (webhook strategy).
 *  - Subscription cancellation with `cancelAtPeriodEnd` semantics.
 */

import pino from 'pino';
import Stripe from 'stripe';
import { config } from '../config.js';
import {
  User,
  CompanyProfile,
  ApplicantProfile,
  Subscription,
  JobPosting,
  PaymentLedger,
  PromotedPosting,
  type ICompanyProfile,
  type IApplicantProfile,
} from '../models/index.js';
import { PlanType, PurchaseType, PromotionDuration, SubscriptionStatus } from '../types/enums.js';
import { AppError } from '../types/errors.js';
import {
  applyFulfillment,
  applySubscriptionEventSync,
  hasManageableSubscription,
  markCancelAtPeriodEnd,
} from './subscription.service.js';

// ── Stripe client (singleton) ────────────────────────────────────────────────

const stripe = new Stripe(config.stripeSecretKey);
const logger = pino({ name: 'stripeService' });

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Maps a Stripe subscription status string to the application's
 * {@link SubscriptionStatus} enum value.
 */
function mapStripeStatus(stripeStatus: Stripe.Subscription.Status): SubscriptionStatus {
  switch (stripeStatus) {
    case 'active':
      return SubscriptionStatus.Active;
    case 'past_due':
      return SubscriptionStatus.PastDue;
    case 'canceled':
      return SubscriptionStatus.Cancelled;
    case 'incomplete':
    case 'incomplete_expired':
      return SubscriptionStatus.Incomplete;
    case 'unpaid':
      return SubscriptionStatus.PastDue;
    default:
      return SubscriptionStatus.Expired;
  }
}

/**
 * Resolves the promotion duration in days from a {@link PromotionDuration} enum value.
 */
function durationToDays(duration: PromotionDuration): number {
  return parseInt(duration, 10);
}

// ── Exported service functions ───────────────────────────────────────────────

/**
 * Retrieves an existing Stripe Customer ID from the company profile, or
 * creates a new Stripe Customer and persists the ID back to the profile.
 *
 * Uses a lazy strategy — Stripe customers are never created at registration
 * time, only on first checkout attempt.
 *
 * @param companyProfile - The company's persisted profile document.
 * @returns The Stripe Customer ID string (e.g. `cus_xxx`).
 */
export async function getOrCreateStripeCustomer(
  userId: string,
): Promise<string> {
  const user = await User.findById(userId);
  if (!user) {
    logger.warn({ userId }, 'Customer resolution failed: User not found');
    throw new AppError('PROFILE_NOT_FOUND', 'User not found', 404);
  }

  if (user.stripeCustomerId) {
    return user.stripeCustomerId;
  }

  let name = user.email;
  const companyProfile = await CompanyProfile.findOne({ userId });
  if (companyProfile) {
    name = companyProfile.companyName;
  } else {
    const applicantProfile = await ApplicantProfile.findOne({ userId });
    if (applicantProfile) {
      name = `${applicantProfile.firstName} ${applicantProfile.lastName}`;
    }
  }

  const customer = await stripe.customers.create({
    name,
    metadata: { userId },
  });

  await User.updateOne(
    { _id: userId },
    { stripeCustomerId: customer.id },
  );

  return customer.id;
}

// ── Checkout session creation ─────────────────────────────────────────────────

export interface CreateCheckoutInput {
  /** MongoDB ObjectId string of the authenticated user (from JWT). */
  userId: string;
  /** Stripe Price ID to charge (subscription or one-time). */
  priceId: string;
  /** Classifies the purchase for fulfillment routing. */
  purchaseType: PurchaseType;
  /** Required when purchaseType is JobPromotion. */
  jobPostingId?: string | undefined;
  /** Required when purchaseType is JobPromotion. */
  promotionDuration?: PromotionDuration | undefined;
}

/**
 * Creates a Stripe Checkout Session and returns its hosted URL.
 *
 * Performs pre-flight guards:
 *  - Subscription purchases: rejects if the company already has an active
 *    or past-due subscription (`ALREADY_SUBSCRIBED`).
 *  - Promotion purchases: validates job posting ownership and rejects if an
 *    unexpired promotion is already running (`PROMOTION_ALREADY_ACTIVE`).
 *
 * The `success_url` is built dynamically based on
 * {@link config.paymentVerificationStrategy}:
 *  - `SUCCESS_URL`: appends `?session_id={CHECKOUT_SESSION_ID}` so the
 *    frontend can call the verification endpoint.
 *  - `WEBHOOK`: uses a clean URL; fulfillment is handled by the webhook.
 *
 * @param input - Checkout parameters.
 * @returns Object containing the Stripe-hosted checkout `url`.
 * @throws {AppError} on guard failures or Stripe API errors.
 */
export async function createCheckoutSession(
  input: CreateCheckoutInput,
): Promise<{ url: string }> {
  const { userId, priceId, purchaseType, jobPostingId, promotionDuration } = input;
  logger.info(
    { userId, priceId, purchaseType, jobPostingId, promotionDuration },
    'Creating Stripe Checkout Session',
  );

  // ── Load profile and resolve / create Stripe customer ────────────
  const isApplicant = purchaseType === PurchaseType.ApplicantSubscription;
  if (isApplicant) {
    const applicantProfile = await ApplicantProfile.findOne({ userId });
    if (!applicantProfile) {
      logger.warn({ userId }, 'Checkout failed: Applicant profile not found');
      throw new AppError('PROFILE_NOT_FOUND', 'Applicant profile not found', 404);
    }
  } else {
    const companyProfile = await CompanyProfile.findOne({ userId });
    if (!companyProfile) {
      logger.warn({ userId }, 'Checkout failed: Company profile not found');
      throw new AppError('PROFILE_NOT_FOUND', 'Company profile not found', 404);
    }
  }
  const stripeCustomerId = await getOrCreateStripeCustomer(userId);

  // ── Pre-flight guards ─────────────────────────────────────────────────────
  if (purchaseType === PurchaseType.CompanySubscription || purchaseType === PurchaseType.ApplicantSubscription) {
    const existing = await Subscription.findOne({ userId });
    if (hasManageableSubscription(existing)) {
      logger.warn({ userId }, 'Checkout failed: user already has an active Premium subscription');
      throw new AppError(
        'ALREADY_SUBSCRIBED',
        'User already has an active subscription',
        409,
      );
    }
  }

  if (purchaseType === PurchaseType.JobPromotion) {
    if (!jobPostingId || !promotionDuration) {
      logger.warn({ userId, jobPostingId, promotionDuration }, 'Checkout failed: Missing promotion details');
      throw new AppError(
        'VALIDATION_ERROR',
        'jobPostingId and promotionDuration are required for job promotions',
        400,
      );
    }
    const posting = await JobPosting.findById(jobPostingId);
    if (!posting) {
      logger.warn({ userId, jobPostingId }, 'Checkout failed: Job posting not found');
      throw new AppError('POSTING_NOT_FOUND', 'Job posting not found', 404);
    }
    if (posting.companyId.toString() !== userId) {
      logger.warn({ userId, jobPostingId, postingCompanyId: posting.companyId }, 'Checkout failed: Company does not own job posting');
      throw new AppError('FORBIDDEN', 'You can only promote your own job postings', 403);
    }
    if (posting.promotedUntil && posting.promotedUntil > new Date()) {
      logger.warn({ userId, jobPostingId, promotedUntil: posting.promotedUntil }, 'Checkout failed: Job promotion already active');
      throw new AppError(
        'PROMOTION_ALREADY_ACTIVE',
        'This job posting already has an active promotion',
        409,
      );
    }
  }

  // ── Build success URL based on verification strategy ──────────────────────
  const successBase = `${config.appUrl}/payment-success`;
  const successUrl =
    config.paymentVerificationStrategy === 'SUCCESS_URL'
      ? `${successBase}?session_id={CHECKOUT_SESSION_ID}`
      : successBase;

  const cancelUrl = isApplicant
    ? `${config.appUrl}/applicant`
    : `${config.appUrl}/company/profile`;

  // ── Compose Stripe Checkout Session parameters ────────────────────────────
  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    customer: stripeCustomerId,
    mode: (purchaseType === PurchaseType.CompanySubscription || purchaseType === PurchaseType.ApplicantSubscription) ? 'subscription' : 'payment',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      userId,
      purchaseType,
      ...(jobPostingId ? { jobPostingId } : {}),
      ...(promotionDuration ? { promotionDuration } : {}),
    },
  };

  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.create(sessionParams);
  } catch (err) {
    logger.error({ err, userId, purchaseType }, 'Failed to create Stripe checkout session');
    throw new AppError('PAYMENT_ERROR', 'Failed to create Stripe checkout session', 502);
  }

  if (!session.url) {
    logger.error({ sessionId: session.id, userId }, 'Stripe returned a session without a URL');
    throw new AppError('PAYMENT_ERROR', 'Stripe returned a session without a URL', 502);
  }

  logger.info(
    { sessionId: session.id, userId, purchaseType, url: session.url },
    'Stripe Checkout Session created successfully',
  );
  return { url: session.url };
}

// ── Order fulfillment ─────────────────────────────────────────────────────────

/**
 * Unified fulfillment function. Updates the database after a confirmed payment.
 *
 * This function is idempotent: it first checks the {@link PaymentLedger} for
 * an existing record matching `session.id`. If one is found the function
 * returns immediately without performing any writes, making it safe to call
 * multiple times for the same session (e.g. webhook retries).
 *
 * Routing logic:
 *  - `CompanySubscription` → upserts {@link CompanySubscription} with Stripe
 *    billing state and sets `planType: Premium`.
 *  - `JobPromotion` → sets `JobPosting.promotedUntil`, upserts
 *    {@link PromotedPosting}, and logs to {@link PaymentLedger}.
 *
 * @param session - A fully hydrated Stripe Checkout Session object.
 */
export async function fulfillOrder(session: Stripe.Checkout.Session): Promise<void> {
  logger.info({ sessionId: session.id }, 'Fulfilling order started');

  // ── Idempotency guard ─────────────────────────────────────────────────────
  const alreadyProcessed = await PaymentLedger.findOne({ stripeSessionId: session.id });
  if (alreadyProcessed) {
    logger.info({ sessionId: session.id }, 'Order fulfillment skipped: session already processed (idempotency)');
    return;
  }

  const userId = session.metadata?.userId;
  const purchaseType = session.metadata?.purchaseType;
  const jobPostingId = session.metadata?.jobPostingId;
  const promotionDuration = session.metadata?.promotionDuration;

  if (!userId || !purchaseType) {
    logger.warn({ sessionId: session.id, metadata: session.metadata }, 'Order fulfillment skipped: missing or invalid session metadata');
    return;
  }

  const now = new Date();

  // ── Subscription fulfillment ──────────────────────────────────────────────
  if (purchaseType === PurchaseType.CompanySubscription || purchaseType === PurchaseType.ApplicantSubscription) {
    const stripeSubscriptionId =
      typeof session.subscription === 'string'
        ? session.subscription
        : session.subscription?.id;

    // Fetch full subscription object to get billing period details.
    let currentPeriodEnd: Date | undefined;
    let stripePriceId: string | undefined;
    if (stripeSubscriptionId) {
      const stripeSub = await stripe.subscriptions.retrieve(stripeSubscriptionId);
      const currentPeriodEndSec = stripeSub.items.data[0]?.current_period_end;
      currentPeriodEnd = currentPeriodEndSec ? new Date(currentPeriodEndSec * 1000) : undefined;
      stripePriceId = stripeSub.items.data[0]?.price.id;
    }

    await applyFulfillment({
      userId,
      purchaseType,
      stripeSubscriptionId,
      stripePriceId,
      currentPeriodEnd,
      paymentReference: session.id,
    });
    logger.info({ sessionId: session.id, userId, stripeSubscriptionId, purchaseType }, 'Subscription fulfilled successfully');
  }

  // ── Promotion fulfillment ─────────────────────────────────────────────────
  if (purchaseType === PurchaseType.JobPromotion) {
    if (!jobPostingId || !promotionDuration) {
      logger.warn({ sessionId: session.id, jobPostingId, promotionDuration }, 'Order fulfillment skipped: promotion details missing');
      return;
    }

    const days = durationToDays(promotionDuration as PromotionDuration);
    const promotedUntil = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    // Update the job posting's denormalized field for fast frontend queries.
    await JobPosting.findByIdAndUpdate(jobPostingId, { promotedUntil });

    // Upsert audit record (one active promotion per posting).
    await PromotedPosting.findOneAndUpdate(
      { jobPostingId },
      {
        $set: {
          jobPostingId,
          startDate: now,
          endDate: promotedUntil,
          feeAmount: session.amount_total ?? 0,
          paymentReference: session.id,
        },
      },
      { upsert: true, new: true },
    );
    logger.info({ sessionId: session.id, userId, jobPostingId, promotedUntil }, 'JobPromotion fulfilled successfully');
  }

  // ── Append to payment ledger ──────────────────────────────────────────────
  await PaymentLedger.create({
    stripeSessionId: session.id,
    userId,
    purchaseType: purchaseType as PurchaseType,
    amountTotal: session.amount_total ?? 0,
    currency: session.currency ?? 'eur',
    ...(jobPostingId ? { jobPostingId } : {}),
  });

  logger.info(
    { sessionId: session.id, userId, purchaseType, amountTotal: session.amount_total },
    'Order fulfillment completed successfully and logged to ledger',
  );
}

// ── SUCCESS_URL verification ──────────────────────────────────────────────────

/**
 * Verifies a Stripe Checkout Session by fetching it directly from the Stripe
 * API and checking its `payment_status`. If the session is paid, delegates to
 * {@link fulfillOrder}.
 *
 * Used exclusively with the `SUCCESS_URL` verification strategy: the frontend
 * posts the `session_id` query param back to the backend, which verifies
 * payment server-side rather than trusting a client-supplied status.
 *
 * @param sessionId - The Stripe Checkout Session ID from the URL query param.
 * @throws {AppError} `CHECKOUT_SESSION_INVALID` if the session was not paid.
 */
export async function verifyAndFulfillSession(
  sessionId: string,
): Promise<{ status: string }> {
  logger.info({ sessionId }, 'Verifying Stripe Checkout Session (SUCCESS_URL strategy)');
  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.retrieve(sessionId);
  } catch (err) {
    logger.error({ sessionId, err }, 'Failed to retrieve Stripe Checkout Session for verification');
    throw new AppError('CHECKOUT_SESSION_INVALID', 'Invalid or expired session ID', 400);
  }

  if (session.payment_status !== 'paid') {
    logger.warn({ sessionId, paymentStatus: session.payment_status }, 'Payment verification failed: session not paid');
    throw new AppError(
      'CHECKOUT_SESSION_INVALID',
      'Payment has not been completed for this session',
      400,
    );
  }

  logger.info({ sessionId, customerId: session.customer }, 'Stripe Checkout Session payment verified as paid. Fulfilling order...');
  await fulfillOrder(session);
  logger.info({ sessionId }, 'Stripe Checkout Session fulfilled successfully');
  return { status: 'fulfilled' };
}

// ── Webhook event handlers ────────────────────────────────────────────────────

/**
 * Constructs and verifies a Stripe webhook event from a raw request body and
 * its signature header. Must be called before any other webhook processing.
 *
 * @param rawBody  - The unparsed request body buffer.
 * @param signature - The `stripe-signature` header value.
 * @throws {AppError} `PAYMENT_ERROR` if signature verification fails.
 */
export function constructWebhookEvent(
  rawBody: Buffer,
  signature: string,
): Stripe.Event {
  if (!config.stripeWebhookSecret) {
    throw new AppError('PAYMENT_ERROR', 'Stripe webhooks are not configured', 400);
  }
  logger.info('Verifying Stripe webhook signature');
  try {
    const event = stripe.webhooks.constructEvent(rawBody, signature, config.stripeWebhookSecret);
    logger.info({ eventId: event.id, eventType: event.type }, 'Stripe webhook signature verified successfully');
    return event;
  } catch (err) {
    logger.error({ err }, 'Stripe webhook signature verification failed');
    throw new AppError('PAYMENT_ERROR', 'Webhook signature verification failed', 400);
  }
}

/**
 * Handles `customer.subscription.updated` and `customer.subscription.deleted`
 * webhook events by syncing the Stripe subscription state to the local
 * Subscription document (via {@link applySubscriptionEventSync}).
 *
 * If the subscription transitions to `Cancelled` or `Expired`, the company's
 * plan is downgraded to `Free`.
 *
 * @param stripeSub - The Stripe Subscription object from the webhook event.
 */
export async function handleSubscriptionEvent(
  stripeSub: Stripe.Subscription,
): Promise<void> {
  const localStatus = mapStripeStatus(stripeSub.status);
  logger.info(
    { subscriptionId: stripeSub.id, stripeStatus: stripeSub.status, localStatus },
    'Processing Stripe webhook subscription event',
  );
  const isInactive =
    localStatus === SubscriptionStatus.Cancelled ||
    localStatus === SubscriptionStatus.Expired ||
    localStatus === SubscriptionStatus.Incomplete;

  const currentPeriodEndSec = stripeSub.items.data[0]?.current_period_end;

  await applySubscriptionEventSync(stripeSub.id, {
    status: localStatus,
    currentPeriodEnd: currentPeriodEndSec ? new Date(currentPeriodEndSec * 1000) : undefined,
    cancelAtPeriodEnd: stripeSub.cancel_at_period_end,
    ...(isInactive ? { planType: PlanType.Free } : {}),
  });
  logger.info({ subscriptionId: stripeSub.id, localStatus }, 'Stripe webhook subscription event processed successfully');
}

/**
 * Handles the `invoice.payment_failed` webhook event.
 *
 * This handler exists purely to surface payment failures
 * in logs for operational visibility.
 *
 * @param invoice - The Stripe Invoice object from the webhook event.
 */
export async function handlePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
  const subscriptionDetails = invoice.parent?.subscription_details;
  const stripeSubscriptionId =
    typeof subscriptionDetails?.subscription === 'string'
      ? subscriptionDetails.subscription
      : subscriptionDetails?.subscription?.id;
  logger.warn(
    { invoiceId: invoice.id, stripeSubscriptionId, customerId: invoice.customer },
    'Stripe invoice payment failed',
  );
}

// ── Subscription management ───────────────────────────────────────────────────

/**
 * Schedules the user's subscription to cancel at the end of the current
 * billing period. The subscription remains `active` until `currentPeriodEnd`,
 * after which Stripe emits a `customer.subscription.deleted` event.
 *
 * @param userId - MongoDB ObjectId string of the authenticated user.
 * @throws {AppError} `SUBSCRIPTION_NOT_FOUND` if no active subscription exists.
 */
export async function cancelSubscription(userId: string): Promise<void> {
  logger.info({ userId }, 'Request received to cancel subscription');
  const sub = await Subscription.findOne({ userId });
  if (!hasManageableSubscription(sub)) {
    logger.warn({ userId }, 'Subscription cancellation failed: active subscription not found');
    throw new AppError(
      'SUBSCRIPTION_NOT_FOUND',
      'No active Stripe subscription found for this user',
      404,
    );
  }

  await stripe.subscriptions.update(sub!.stripeSubscriptionId!, {
    cancel_at_period_end: true,
  });

  await markCancelAtPeriodEnd(userId);
  logger.info({ userId, subscriptionId: sub!.stripeSubscriptionId }, 'Subscription scheduled for cancellation at period end successfully');
}

/**
 * Returns the current {@link Subscription} for the given user.
 *
 * @param userId - MongoDB ObjectId string of the authenticated user.
 * @returns The lean subscription document, or `null` if none exists.
 */
export async function getSubscriptionStatus(userId: string) {
  return Subscription.findOne({ userId }).lean().exec();
}
