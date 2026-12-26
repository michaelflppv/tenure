/**
 * @fileoverview Mongoose schema and model for the NewsItem document.
 *
 * Persists news headlines fetched from third-party providers, providing
 * a stable document for the AI summarization job to annotate.
 */

import mongoose, { type Document, Schema } from 'mongoose';

/**
 * TypeScript interface for a persisted NewsItem document.
 */
export interface INewsItem extends Document {
  /** Reference to the {@link CompanyProfile} document this news item relates to. */
  companyId: mongoose.Types.ObjectId;
  /** The news article headline as returned by the external provider. */
  headline: string;
  /** Display name of the news source (e.g. 'Reuters', 'TechCrunch'). */
  sourceName: string;
  /** Canonical URL of the original article at the external news source. */
  externalUrl: string;
  /** Plain-text article description or snippet as supplied by the provider. */
  description?: string;
  /** Author or creator name when supplied by the provider. */
  author?: string;
  /** Publication timestamp as reported by the provider. */
  publishedAt: Date;
  /** Timestamp of when this item was fetched and persisted. */
  fetchedAt: Date;
}

const NewsItemSchema = new Schema<INewsItem>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'CompanyProfile', required: true },
    headline: { type: String, required: true, trim: true },
    sourceName: { type: String, required: true, trim: true },
    externalUrl: { type: String, required: true },
    description: { type: String },
    author: { type: String },
    publishedAt: { type: Date, required: true },
    fetchedAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

NewsItemSchema.index({ companyId: 1, fetchedAt: -1 });
NewsItemSchema.index({ fetchedAt: -1 });
NewsItemSchema.index({ companyId: 1, externalUrl: 1 }, { unique: true });

export const NewsItem = mongoose.model<INewsItem>('NewsItem', NewsItemSchema);
