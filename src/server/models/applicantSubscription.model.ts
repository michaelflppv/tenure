/**
 * @fileoverview Mongoose discriminator model for ApplicantSubscription documents.
 *
 * Extends the {@link Subscription} base model for applicant-type billing
 * records. No additional fields are required beyond the base schema. The
 * discriminator exists so that subscription services can query applicant
 * subscriptions independently.
 *
 * The unique `userId` constraint is declared once on the base SubscriptionSchema
 * so it applies collection-wide.
 */

import { Schema } from 'mongoose';
import { Subscription, type ISubscription } from './subscription.model.js';

/** ApplicantSubscription adds no fields beyond the base {@link ISubscription}. */
export type IApplicantSubscription = ISubscription;

const ApplicantSubscriptionSchema = new Schema<IApplicantSubscription>({}, { versionKey: false });

export const ApplicantSubscription = Subscription.discriminator<IApplicantSubscription>(
  'ApplicantSubscription',
  ApplicantSubscriptionSchema,
);
