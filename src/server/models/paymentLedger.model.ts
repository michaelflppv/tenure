/**
 * @fileoverview Mongoose schema and model for the PaymentLedger document.
 *
 * Provides an append-only audit trail for every completed Stripe payment,
 * whether it is a recurring company subscription or a one-time job promotion
 * purchase. The {@link IPaymentLedger.stripeSessionId} field acts as a
 * natural idempotency key: the fulfillment service checks for an existing
 * record before processing an event, preventing duplicate database writes if
 * a webhook is delivered more than once.
 */

import mongoose, { type Document, Schema } from 'mongoose';
import { PurchaseType } from '../types/enums.js';

/**
 * TypeScript interface for a persisted PaymentLedger document.
 */
export interface IPaymentLedger extends Document {
  /** Stripe Checkout Session ID. Used as the idempotency key for fulfillment. */
  stripeSessionId: string;
  /** Reference to the {@link User} document of the paying user. */
  userId: mongoose.Types.ObjectId;
  /** Classifies the purchase for fulfillment routing and reporting. */
  purchaseType: PurchaseType;
  /** Total amount charged, in the smallest currency unit (e.g. cents for EUR). */
  amountTotal: number;
  /** ISO 4217 three-letter currency code reported by Stripe (e.g. 'eur'). */
  currency: string;
  /** Reference to the promoted {@link JobPosting}, populated only for JobPromotion purchases. */
  jobPostingId?: mongoose.Types.ObjectId;
  /** Timestamp of the payment, set automatically by Mongoose. */
  createdAt: Date;
}

const PaymentLedgerSchema = new Schema<IPaymentLedger>(
  {
    stripeSessionId: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    purchaseType: { type: String, enum: Object.values(PurchaseType), required: true },
    amountTotal: { type: Number, required: true },
    currency: { type: String, required: true },
    jobPostingId: { type: Schema.Types.ObjectId, ref: 'JobPosting' },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

// Primary idempotency guard — must be unique across all sessions.
PaymentLedgerSchema.index({ stripeSessionId: 1 }, { unique: true });
// Supports history queries: "all payments made by user X".
PaymentLedgerSchema.index({ userId: 1, createdAt: -1 });

export const PaymentLedger = mongoose.model<IPaymentLedger>(
  'PaymentLedger',
  PaymentLedgerSchema,
);
