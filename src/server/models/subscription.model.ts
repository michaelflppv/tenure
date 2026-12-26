/**
 * @fileoverview Mongoose discriminator base model for Subscription documents.
 *
 * Holds all billing fields shared between applicant and company subscriptions
 * in a single `subscriptions` collection. {@link SubscriptionSchema} is exported
 * so that {@link ApplicantSubscription} and {@link CompanySubscription} can register
 * as discriminators without re-importing the compiled model. Services must use the
 * discriminator models rather than this base model directly.
 */

import mongoose, { type Document, Schema } from 'mongoose';
import { PlanType, SubscriptionStatus } from '../types/enums.js';

/**
 * TypeScript interface for a persisted Subscription base document.
 */
export interface ISubscription extends Document {
  /** Reference to the {@link User} document that holds this subscription. */
  userId: mongoose.Types.ObjectId;
  /** Subscription tier controlling which features the user may access. */
  planType: PlanType;
  /** Current billing lifecycle state of the subscription. */
  status: SubscriptionStatus;
  /** Date on which the subscription period begins. */
  startDate: Date;
  /** Date on which the subscription period ends. Optional; absent for open-ended plans. */
  endDate?: Date;
  /** External payment provider reference string for reconciliation. Optional. */
  paymentReference?: string;
  /** Stripe Subscription ID (e.g. 'sub_xxx'). Set on subscription purchase. Optional. */
  stripeSubscriptionId?: string;
  /** Stripe Price ID used for this subscription (e.g. 'price_xxx'). Optional. */
  stripePriceId?: string;
  /** End of the current billing period; updated by Stripe on each renewal. Optional. */
  currentPeriodEnd?: Date;
  /** When true, the subscription cancels at the end of the current period rather than immediately. */
  cancelAtPeriodEnd?: boolean;
  /** Date on which the free trial period ends. Optional. */
  trialEndsAt?: Date;
}

export const SubscriptionSchema = new Schema<ISubscription>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    planType: {
      type: String,
      enum: Object.values(PlanType),
      required: true,
      default: PlanType.Free,
    },
    status: {
      type: String,
      enum: Object.values(SubscriptionStatus),
      required: true,
      default: SubscriptionStatus.Active,
    },
    startDate: { type: Date, required: true, default: Date.now },
    endDate: { type: Date },
    paymentReference: { type: String },
    stripeSubscriptionId: { type: String },
    stripePriceId: { type: String },
    currentPeriodEnd: { type: Date },
    cancelAtPeriodEnd: { type: Boolean, default: false },
    trialEndsAt: { type: Date },
  },
  { discriminatorKey: '__t', collection: 'subscriptions', versionKey: false },
);

// One subscription per user. Declared unique on the base schema
SubscriptionSchema.index({ userId: 1 }, { unique: true });
SubscriptionSchema.index({ stripeSubscriptionId: 1 });

export const Subscription = mongoose.model<ISubscription>('Subscription', SubscriptionSchema);
