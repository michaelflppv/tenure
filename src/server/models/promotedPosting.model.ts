/**
 * @fileoverview Mongoose schema and model for the PromotedPosting document.
 *
 * Tracks the promotion period and payment details for {@link JobPosting}
 * documents that companies pay to surface in the applicant-facing matching
 * panel. A pre-validate hook rejects documents where `endDate` is not strictly
 * after `startDate`.
 */

import mongoose, { type Document, Schema } from 'mongoose';
import { AppError } from '../types/errors.js';

/**
 * TypeScript interface for a persisted PromotedPosting document.
 */
export interface IPromotedPosting extends Document {
  /** Reference to the {@link JobPosting} being promoted. Unique — one active promotion per posting. */
  jobPostingId: mongoose.Types.ObjectId;
  /** Date on which the promotion period begins. */
  startDate: Date;
  /** Date on which the promotion period ends. Must be strictly after startDate. */
  endDate: Date;
  /** Fee charged for the promotion in the company's billing currency. */
  feeAmount: number;
  /** External payment provider reference string for reconciliation and auditing. */
  paymentReference: string;
}

const PromotedPostingSchema = new Schema<IPromotedPosting>(
  {
    jobPostingId: { type: Schema.Types.ObjectId, ref: 'JobPosting', required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    feeAmount: { type: Number, required: true },
    paymentReference: { type: String, required: true },
  },
  { versionKey: false },
);

PromotedPostingSchema.pre('validate', async function () {
  if (this.endDate <= this.startDate) {
    throw new AppError('VALIDATION_ERROR', 'endDate must be strictly after startDate', 400);
  }
});

PromotedPostingSchema.index({ jobPostingId: 1 }, { unique: true });
PromotedPostingSchema.index({ endDate: 1 });

export const PromotedPosting = mongoose.model<IPromotedPosting>(
  'PromotedPosting',
  PromotedPostingSchema,
);
