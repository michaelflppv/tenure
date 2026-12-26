/**
 * @fileoverview Mongoose discriminator model for CompanySubscription documents.
 *
 * Extends the {@link Subscription} base model for company-type billing records,
 * adding `contractReference` to support B2B invoicing workflows that have no
 * applicant-side equivalent.
 *
 * The unique `userId` constraint is declared once on the base SubscriptionSchema
 * so it applies collection-wide.
 */

import { Schema } from 'mongoose';
import { Subscription, type ISubscription } from './subscription.model.js';

/**
 * TypeScript interface for a persisted CompanySubscription document.
 */
export interface ICompanySubscription extends ISubscription {
  /** B2B contract reference string used to correlate the subscription with an external invoice. Optional. */
  contractReference?: string;
}

const CompanySubscriptionSchema = new Schema<ICompanySubscription>(
  {
    contractReference: { type: String },
  },
  { versionKey: false },
);

export const CompanySubscription = Subscription.discriminator<ICompanySubscription>(
  'CompanySubscription',
  CompanySubscriptionSchema,
);
