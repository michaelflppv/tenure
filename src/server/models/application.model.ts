/**
 * @fileoverview Mongoose schema and model for the Application document.
 *
 * Represents an applicant's tracking record for a specific {@link JobPosting},
 * linking a {@link User} to a posting and recording the current Kanban stage
 * and personal notes. AI-generated summaries are stored in the AiSummary
 * collection, keyed by company, and shared across all Applications for that company.
 */

import mongoose, { type Document, Schema } from 'mongoose';
import { ApplicantStage, CompanyStage } from '../types/enums.js';

/**
 * TypeScript interface for a persisted Application document.
 */
export interface IApplication extends Document {
  /** Reference to the {@link User} document of the applicant who owns this tracking record. */
  userId: mongoose.Types.ObjectId;
  /** Reference to the {@link JobPosting} this application tracks. */
  jobPostingId: mongoose.Types.ObjectId;
  /** Kanban stage self-reported by the applicant. */
  applicantStage: ApplicantStage;
  /** Formal recruitment status set by the company. */
  companyStage?: CompanyStage | null;
  /** Free-text notes written by the applicant about this application. */
  userNotes: string;
  /** Timestamp of when the applicant formally submitted their application. Optional. */
  submittedAt?: Date;
  /** Timestamp of the most recent modification to this document. Updated by pre-save hook. */
  updatedAt: Date;
}

const ApplicationSchema = new Schema<IApplication>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    jobPostingId: { type: Schema.Types.ObjectId, ref: 'JobPosting', required: true },
    applicantStage: {
      type: String,
      enum: Object.values(ApplicantStage),
      required: true,
      default: ApplicantStage.Saved,
    },
    companyStage: {
      type: String,
      enum: Object.values(CompanyStage),
      default: null,
    },
    userNotes: { type: String, default: '' },
    submittedAt: { type: Date },
    updatedAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

ApplicationSchema.pre('save', function () {
  this.updatedAt = new Date();
});

// Fetch all applications owned by a single applicant.
ApplicationSchema.index({ userId: 1 });
// Filter an applicant's board by Kanban column without a full collection scan.
ApplicationSchema.index({ userId: 1, applicantStage: 1 });
// Support the company-side query that lists all applicants for a given posting.
ApplicationSchema.index({ jobPostingId: 1 });
// Filter cards by recruitment stage within a single posting.
ApplicationSchema.index({ companyStage: 1, jobPostingId: 1 });

export const Application = mongoose.model<IApplication>('Application', ApplicationSchema);
