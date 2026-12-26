/**
 * @fileoverview Mongoose schema and model for the AiSummary document.
 *
 * Stores a persistent AI-generated news summary for a given company, shared
 * across all {@link Application} documents that reference the same
 * {@link CompanyProfile}.
 */

import mongoose, { type Document, Schema } from 'mongoose';

/**
 * TypeScript interface for a persisted AiSummary document.
 */
export interface IAiSummary extends Document {
  /** Reference to the {@link CompanyProfile} whose news this summary is based on. */
  companyId: mongoose.Types.ObjectId;
  /** AI-generated plain-text summary of recent company news. */
  summary: string;
  /** Timestamp of when this summary was last generated or updated. */
  generatedAt: Date;
}

const AiSummarySchema = new Schema<IAiSummary>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'CompanyProfile', required: true },
    summary: { type: String, required: true },
    generatedAt: { type: Date, required: true },
  },
  { versionKey: false },
);

AiSummarySchema.index({ companyId: 1 }, { unique: true });

export const AiSummary = mongoose.model<IAiSummary>('AiSummary', AiSummarySchema);
