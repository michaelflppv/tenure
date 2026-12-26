/**
 * @fileoverview Express Router definition for the `/api/v1/checkout` endpoint group.
 *
 * Note: The webhook endpoint (`POST /api/v1/checkout/webhook`) is NOT mounted
 * here. It is registered directly in `src/api.ts` **before** `express.json()`
 * so that Stripe's raw request body is preserved for signature verification.
 * All other routes in this router are JSON-body routes protected by JWT auth.
 */

import { Router } from 'express';
import {
  createCheckoutSessionController,
  verifySessionController,
  cancelSubscriptionController,
  getSubscriptionStatusController,
} from '../controllers/checkout.controller.js';
import { checkAuthentication, requireRole, validate, createCheckoutSessionSchema } from '../middlewares.js';
import { UserRole } from '../types/enums.js';

export const checkoutRouter = Router();

/**
 * POST /api/v1/checkout/create-session
 *
 * Creates a Stripe Checkout Session for a subscription or job promotion.
 * Redirects the user to the Stripe-hosted payment page.
 *
 * Protected: requires Company or Applicant role.
 */
checkoutRouter.post(
  '/create-session',
  checkAuthentication,
  requireRole(UserRole.Company, UserRole.Applicant),
  validate(createCheckoutSessionSchema),
  createCheckoutSessionController,
);

/**
 * GET /api/v1/checkout/verify-session?session_id=cs_xxx
 *
 * Verifies a completed Stripe Checkout Session and triggers order fulfillment.
 * Used exclusively with the SUCCESS_URL verification strategy.
 *
 * Protected: requires Company or Applicant role.
 */
checkoutRouter.get(
  '/verify-session',
  checkAuthentication,
  requireRole(UserRole.Company, UserRole.Applicant),
  verifySessionController,
);

/**
 * POST /api/v1/checkout/cancel-subscription
 *
 * Schedules the user's subscription to cancel at end of the billing period.
 *
 * Protected: requires Company or Applicant role.
 */
checkoutRouter.post(
  '/cancel-subscription',
  checkAuthentication,
  requireRole(UserRole.Company, UserRole.Applicant),
  cancelSubscriptionController,
);

/**
 * GET /api/v1/checkout/subscription-status
 *
 * Returns the current Subscription document for the authenticated user.
 *
 * Protected: requires Company or Applicant role.
 */
checkoutRouter.get(
  '/subscription-status',
  checkAuthentication,
  requireRole(UserRole.Company, UserRole.Applicant),
  getSubscriptionStatusController,
);
