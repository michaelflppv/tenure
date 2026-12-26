/**
 * @fileoverview Mongoose schema and model for the CompanyProfile document.
 *
 * Holds display and operational data specific to company accounts. Maintains
 * a one-to-one relationship with a {@link User} document whose role is
 * {@link UserRole.Company}. Created atomically alongside the parent User
 * document during company registration.
 */

import mongoose, { type Document, Schema } from 'mongoose';

/**
 * TypeScript interface for a persisted CompanyProfile document.
 */
export interface ICompanyProfile extends Document {
  /** Reference to the associated {@link User} document. */
  userId: mongoose.Types.ObjectId;
  /** Legal or trading name of the company; displayed on all job postings. */
  companyName: string;
  /** Industry sector (e.g. "Software", "Finance"). Optional. */
  industry?: string;
  /** City or country of the company's headquarters. Optional. */
  headquarterLocation?: string;
  /** Public-facing website URL. Optional. */
  websiteURL?: string;
  /** Free-text company description shown on the company profile page. Optional. */
  description?: string;
  /** Employee count range string (e.g. "1–10", "51–200"). Optional. */
  employeeRange?: string;
  /** Company profile image. Optional. */
  logoURL?: string;
  /** Company banner image. Optional. */
  bannerImageURL?: string;
}

const CompanyProfileSchema = new Schema<ICompanyProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    companyName: { type: String, required: true, trim: true },
    industry: { type: String, trim: true },
    headquarterLocation: { type: String },
    websiteURL: { type: String },
    description: { type: String },
    employeeRange: { type: String },
    logoURL: { type: String },
    bannerImageURL: { type: String },
  },
  { versionKey: false },
);

// Enforces the one-to-one relationship between User and CompanyProfile.
CompanyProfileSchema.index({ userId: 1 }, { unique: true });
// Supports case-insensitive company name lookups used during news article fetching.
CompanyProfileSchema.index({ companyName: 1 }, { collation: { locale: 'en', strength: 2 } });

export const CompanyProfile = mongoose.model<ICompanyProfile>(
  'CompanyProfile',
  CompanyProfileSchema,
);
