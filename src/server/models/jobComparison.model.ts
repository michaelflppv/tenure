/**
 * @fileoverview Mongoose schema and model for the JobComparison document.
 *
 * Persists the set of Applications an applicant has selected for side-by-side comparison.
 */

import mongoose, { type Document, Schema } from 'mongoose';

/** 
 * TypeScript interface for a persisted JobComparison document. 
 */
export interface IJobComparison extends Document {
  /** Applicant who owns this comparison selection. */
  userId: mongoose.Types.ObjectId;
  /** Ordered list of applicant-owned Application ids selected for comparison. */
  applicationIds: mongoose.Types.ObjectId[];
}

const JobComparisonSchema = new Schema<IJobComparison>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    applicationIds: [{ type: Schema.Types.ObjectId, ref: 'Application', required: true }],
  },
  { versionKey: false },
);

JobComparisonSchema.index({ userId: 1 }, { unique: true });

export const JobComparison = mongoose.model<IJobComparison>(
  'JobComparison',
  JobComparisonSchema,
);
