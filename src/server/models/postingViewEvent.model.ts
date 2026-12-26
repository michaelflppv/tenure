/**
 * @fileoverview Mongoose schema and model for the PostingViewEvent document.
 *
 * Captures a record of each {@link JobPosting} view so that scheduled aggregation
 * jobs can compute category-level engagement metrics without storing any personally
 * identifying information. This collection is append-only.
 */

import mongoose, { type Document, Schema } from 'mongoose';

/**
 * TypeScript interface for a persisted PostingViewEvent document.
 */
export interface IPostingViewEvent extends Document {
  /** Reference to the {@link JobPosting} that was viewed. */
  jobPostingId: mongoose.Types.ObjectId;
  /** Job category label snapshotted at view time; used for category-level aggregation. */
  jobCategory: string;
  /** Timestamp of when the view event was recorded. */
  viewedAt: Date;
}

const PostingViewEventSchema = new Schema<IPostingViewEvent>(
  {
    jobPostingId: { type: Schema.Types.ObjectId, ref: 'JobPosting', required: true },
    jobCategory: { type: String, required: true },
    viewedAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

PostingViewEventSchema.index({ jobPostingId: 1 });
PostingViewEventSchema.index({ jobPostingId: 1, viewedAt: -1 });

export const PostingViewEvent = mongoose.model<IPostingViewEvent>(
  'PostingViewEvent',
  PostingViewEventSchema,
);
