/**
 * @fileoverview Express controller functions for the `/api/v1/checkout` route group.
 *
 * Each controller is a thin adapter between the HTTP layer and the
 * {@link stripe.service} business logic. Controllers are responsible only for:
 *  - Extracting validated input from the request.
 *  - Calling the appropriate service function.
 *  - Sending the standard `{ data, error }` response envelope.
 *
 * Error handling is delegated to the global {@link errorHandler} middleware
 * via `next(err)`.
 */

import { type Request, type Response, type NextFunction } from 'express';
import {
  createCheckoutSession,
  verifyAndFulfillSession,
  fulfillOrder,
  handleSubscriptionEvent,
  handlePaymentFailed,
  constructWebhookEvent,
  cancelSubscription,
} from '../services/stripe.service.js';
import { getSubscription } from '../services/subscription.service.js';
import { PurchaseType, PromotionDuration } from '../types/enums.js';
import { AppError } from '../types/errors.js';
import type Stripe from 'stripe';
import { config } from '../config.js';

// ── POST /api/v1/checkout/create-session ─────────────────────────────────────

/**
 * Creates a Stripe Checkout Session and returns the hosted URL.
 *
 * Request body is pre-validated by `createCheckoutSessionSchema` in the route
 * definition. `req.userId` is set by the `checkAuthentication` middleware.
 *
 * Response: `{ data: { url: string } }`
 */
export async function createCheckoutSessionController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { purchaseType, jobPostingId, promotionDuration } = req.body as {
      purchaseType: PurchaseType;
      jobPostingId?: string;
      promotionDuration?: PromotionDuration;
    };

    let priceId = '';
    if (purchaseType === PurchaseType.CompanySubscription) {
      priceId = config.stripePriceCompanyPremium;
    } else if (purchaseType === PurchaseType.ApplicantSubscription) {
      priceId = config.stripePriceApplicantPremium;
    } else if (purchaseType === PurchaseType.JobPromotion) {
      if (promotionDuration === PromotionDuration.Days14) {
        priceId = config.stripePricePromo14d;
      } else if (promotionDuration === PromotionDuration.Days31) {
        priceId = config.stripePricePromo31d;
      } else if (promotionDuration === PromotionDuration.Days60) {
        priceId = config.stripePricePromo60d;
      }
    }

    if (!priceId) {
      throw new AppError('VALIDATION_ERROR', 'Stripe price configuration is missing or invalid for this purchase type', 400);
    }

    const result = await createCheckoutSession({
      userId: req.userId!,
      priceId,
      purchaseType,
      jobPostingId,
      promotionDuration,
    });

    res.status(200).json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

// ── GET /api/v1/checkout/verify-session ──────────────────────────────────────

/**
 * Verifies a Stripe Checkout Session and triggers order fulfillment.
 *
 * Used exclusively with the `SUCCESS_URL` verification strategy. The frontend
 * sends the `session_id` query parameter returned by Stripe's redirect.
 *
 * Query params: `session_id` (required)
 * Response: `{ data: { status: 'fulfilled' } }`
 */
export async function verifySessionController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const sessionId = req.query['session_id'] as string | undefined;
    if (!sessionId) {
      next(new AppError('VALIDATION_ERROR', 'session_id query parameter is required', 400));
      return;
    }

    const result = await verifyAndFulfillSession(sessionId);
    res.status(200).json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

// ── POST /api/v1/checkout/webhook ────────────────────────────────────────────

/**
 * Stripe webhook listener. Receives raw events, verifies the Stripe signature,
 * and dispatches to the appropriate handler.
 *
 * Handled events:
 *  - `checkout.session.completed` → {@link fulfillOrder}
 *  - `customer.subscription.updated` → {@link handleSubscriptionEvent}
 *  - `customer.subscription.deleted` → {@link handleSubscriptionEvent}
 *  - `invoice.payment_failed` → {@link handlePaymentFailed}
 *
 * This route must receive the **raw** (unparsed) request body, which is why it
 * is mounted with `express.raw()` in `api.ts` before the global `express.json()`
 * middleware. Responds with HTTP 200 immediately on unhandled event types to
 * prevent Stripe from retrying benign events.
 *
 * Response: `{ data: { received: true } }` (always HTTP 200 on success)
 */
export async function webhookController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const signature = req.headers['stripe-signature'] as string;
    if (!signature) {
      next(new AppError('PAYMENT_ERROR', 'Missing stripe-signature header', 400));
      return;
    }

    const event = constructWebhookEvent(req.body as Buffer, signature);

    switch (event.type) {
      case 'checkout.session.completed':
        await fulfillOrder(event.data.object as Stripe.Checkout.Session);
        break;

      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await handleSubscriptionEvent(event.data.object as Stripe.Subscription);
        break;

      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        // Acknowledge but do not process other event types.
        break;
    }

    res.status(200).json({ data: { received: true }, error: null });
  } catch (err) {
    next(err);
  }
}

// ── POST /api/v1/checkout/cancel-subscription ────────────────────────────────

/**
 * Schedules the authenticated company's subscription to cancel at the end of
 * the current billing period.
 *
 * Response: `{ data: { message: string } }`
 */
export async function cancelSubscriptionController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await cancelSubscription(req.userId!);
    res.status(200).json({
      data: { message: 'Subscription will be cancelled at the end of the billing period.' },
      error: null,
    });
  } catch (err) {
    next(err);
  }
}

// ── GET /api/v1/checkout/subscription-status ─────────────────────────────────

/**
 * Returns the current subscription document for the authenticated company.
 *
 * Response: `{ data: CompanySubscription | null }`
 */
export async function getSubscriptionStatusController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const subscription = await getSubscription(req.userId!, req.userRole!);
    res.status(200).json({ data: subscription, error: null });
  } catch (err) {
    next(err);
  }
}
