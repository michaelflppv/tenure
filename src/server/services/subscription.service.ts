/**
 * @fileoverview Business logic for Subscription lookup and Free/Premium
 * plan-gating checks.
 */

import {
  Subscription,
  ApplicantSubscription,
  CompanySubscription,
  type ISubscription,
} from '../models/index.js';
import { PlanType, PurchaseType, SubscriptionStatus, UserRole } from '../types/enums.js';
import { AppError } from '../types/errors.js';

/**
 * Looks up the caller's Subscription document by role-specific discriminator,
 * without creating one.
 *
 * @param userId    MongoDB ObjectId string of the authenticated user.
 * @param userRole  Role of the authenticated user; selects the discriminator model.
 * @returns The user's persisted {@link ISubscription} document, or `null` if none exists yet.
 */
export async function getSubscription(
  userId: string,
  userRole: UserRole,
): Promise<ISubscription | null> {
  const SubscriptionModel = (
    userRole === UserRole.Applicant ? ApplicantSubscription : CompanySubscription
  ) as typeof Subscription;

  return SubscriptionModel.findOne({ userId });
}

/**
 * Creates the caller's Free/Active Subscription document if none exists yet.
 *
 * @param userId    MongoDB ObjectId string of the authenticated user.
 * @param userRole  Role of the authenticated user; selects the discriminator model.
 * @returns The user's persisted {@link ISubscription} document.
 */
export async function getOrCreateSubscription(
  userId: string,
  userRole: UserRole,
): Promise<ISubscription> {
  const SubscriptionModel = (
    userRole === UserRole.Applicant ? ApplicantSubscription : CompanySubscription
  ) as typeof Subscription;

  const existing = await SubscriptionModel.findOne({ userId });
  if (existing) return existing;

  const trialEndsAt =
    userRole === UserRole.Applicant
      ? new Date(Date.now() + 180 * 24 * 60 * 60 * 1000)
      : undefined;

  try {
    return await SubscriptionModel.create({
      userId,
      planType: PlanType.Free,
      status: SubscriptionStatus.Active,
      ...(trialEndsAt ? { trialEndsAt } : {}),
    });
  } catch (err: unknown) {
    // Duplicate-key race: another request created the document concurrently.
    if ((err as { code?: number }).code === 11000) {
      const raced = await SubscriptionModel.findOne({ userId });
      if (raced) return raced;
    }
    throw err;
  }
}

/**
 * Determines whether a subscription grants Premium-tier access.
 *
 * @param sub - The subscription document to evaluate, or `null` if the
 *              caller has no Subscription yet (treated as not Premium).
 * @returns `true` when an active trial is running, or when the plan is Premium,
 *          the billing status is Active or PastDue, and — if scheduled to cancel —
 *          the current period hasn't ended yet.
 */
export function isPremiumActive(sub: ISubscription | null): boolean {
  if (!sub) return false;

  if (sub.trialEndsAt && new Date(sub.trialEndsAt).getTime() > Date.now()) {
    return true;
  }

  if (sub.planType !== PlanType.Premium) return false;
  if (sub.status !== SubscriptionStatus.Active && sub.status !== SubscriptionStatus.PastDue) {
    return false;
  }
  if (
    sub.cancelAtPeriodEnd &&
    sub.currentPeriodEnd &&
    sub.currentPeriodEnd.getTime() <= Date.now()
  ) {
    return false;
  }
  return true;
}

/**
 * Determines whether a subscription is both Premium-active and has a Stripe
 * subscription id to reference.
 *
 * @param sub - The subscription document to evaluate, or `null`.
 */
export function hasManageableSubscription(sub: ISubscription | null): boolean {
  return isPremiumActive(sub) && !!sub?.stripeSubscriptionId;
}

export interface ApplyFulfillmentInput {
  userId: string;
  purchaseType: PurchaseType.CompanySubscription | PurchaseType.ApplicantSubscription;
  stripeSubscriptionId?: string | undefined;
  stripePriceId?: string | undefined;
  currentPeriodEnd?: Date | undefined;
  paymentReference: string;
}

/**
 * Upserts the Subscription document for a fulfilled Premium checkout,
 * selecting the correct discriminator model by purchase type.
 */
export async function applyFulfillment(input: ApplyFulfillmentInput): Promise<ISubscription> {
  const {
    userId,
    purchaseType,
    stripeSubscriptionId,
    stripePriceId,
    currentPeriodEnd,
    paymentReference,
  } = input;
  const SubscriptionModel = (
    purchaseType === PurchaseType.CompanySubscription ? CompanySubscription : ApplicantSubscription
  ) as typeof Subscription;

  return SubscriptionModel.findOneAndUpdate(
    { userId },
    {
      $set: {
        userId,
        planType: PlanType.Premium,
        status: SubscriptionStatus.Active,
        startDate: new Date(),
        stripeSubscriptionId,
        stripePriceId,
        currentPeriodEnd,
        cancelAtPeriodEnd: false,
        paymentReference,
      },
    },
    { upsert: true, new: true },
  );
}

export interface SubscriptionEventPatch {
  status: SubscriptionStatus;
  currentPeriodEnd?: Date | undefined;
  cancelAtPeriodEnd: boolean;
  planType?: PlanType | undefined;
}

/**
 * Persists a Stripe subscription-lifecycle status sync.
 */
export async function applySubscriptionEventSync(
  stripeSubscriptionId: string,
  patch: SubscriptionEventPatch,
): Promise<void> {
  await Subscription.findOneAndUpdate(
    { stripeSubscriptionId },
    {
      $set: {
        status: patch.status,
        currentPeriodEnd: patch.currentPeriodEnd,
        cancelAtPeriodEnd: patch.cancelAtPeriodEnd,
        ...(patch.planType !== undefined ? { planType: patch.planType } : {}),
      },
    },
  );
}

/**
 * Marks a user's Subscription as scheduled to cancel at period end.
 *
 * @throws {AppError} SUBSCRIPTION_NOT_FOUND (404) if no Subscription exists for userId.
 */
export async function markCancelAtPeriodEnd(userId: string): Promise<ISubscription> {
  const updated = await Subscription.findOneAndUpdate(
    { userId },
    { cancelAtPeriodEnd: true },
    { new: true },
  );
  if (!updated) {
    throw new AppError(
      'SUBSCRIPTION_NOT_FOUND',
      'No active Stripe subscription found for this user',
      404,
    );
  }
  return updated;
}
