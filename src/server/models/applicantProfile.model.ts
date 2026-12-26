/**
 * @fileoverview Mongoose schema and model for the ApplicantProfile document.
 *
 * Holds display and preference data specific to applicant accounts. Maintains
 * a one-to-one relationship with a {@link User} document whose role is
 * {@link UserRole.Applicant}. Created atomically alongside the parent User
 * document during applicant registration.
 */

import mongoose, { type Document, Schema } from 'mongoose';
import { DocumentType } from '../types/enums.js';
import type { LocationValue } from '../types/location.js';

/**
 * Metadata for a document submitted by an applicant on their profile.
 *
 * These documents are reusable profile-level files and intentionally separate
 * from {@link ApplicationDocument}, which is scoped to a specific application.
 */
export interface IApplicantDocument {
  /** Embedded MongoDB ObjectId used for download/delete operations. */
  _id: mongoose.Types.ObjectId;
  /** Semantic document category, mirrors {@link DocumentType} used on ApplicationDocument. */
  documentType: DocumentType;
  /** Original file name provided by the applicant. */
  fileName: string;
  /** MIME type captured from the uploaded file. */
  mimeType: string;
  /** File size in bytes, used by the frontend for display. */
  fileSize: number;
  /** Raw binary content of the uploaded file, stored directly in MongoDB. */
  fileData: Buffer;
  /** Timestamp of when this document was uploaded. */
  uploadedAt: Date;
}

/**
 * Inline subdocument holding the applicant's platform-level digest preferences.
 * Shared across all companies — one setting governs the entire digest feature.
 */
export interface IDigestSettings {
  /** Whether the applicant has opted in to receive digest emails. */
  enabled: boolean;
  /** Frequency at which digest emails are sent when enabled. */
  frequency: 'daily' | 'weekly';
}

/**
 * TypeScript interface for a persisted ApplicantProfile document.
 */
export interface IApplicantProfile extends Document {
  /** Reference to the associated {@link User} document. */
  userId: mongoose.Types.ObjectId;
  /** Applicant's given name, required for display across the UI. */
  firstName: string;
  /** Applicant's family name, required for display across the UI. */
  lastName: string;
  /** Short profile slogan shown below the applicant's name. Optional. */
  slogan?: string;
  /** URL of the profile picture stored in object storage. Optional. */
  profilePictureURL?: string;
  /** City and country the applicant is based in. */
  location?: LocationValue;
  /** Applicant's contact phone number. Optional. */
  phoneNumber?: string;
  /** Documents uploaded by the applicant for use across job applications. */
  documents: IApplicantDocument[];
  /** Timestamp of when the applicant account was created; marks the start of membership. */
  membershipSince: Date;
  /** Platform-level news digest email preference. */
  digestSettings: IDigestSettings;
}

/** Embedded schema for applicant profile documents. */
const ApplicantDocumentSchema = new Schema<IApplicantDocument>(
  {
    documentType: { type: String, enum: Object.values(DocumentType), required: true },
    fileName: { type: String, required: true, trim: true },
    mimeType: { type: String, required: true, trim: true },
    fileSize: { type: Number, required: true },
    fileData: { type: Buffer, required: true },
    uploadedAt: { type: Date, required: true, default: Date.now },
  },
  { versionKey: false },
);

const ApplicantProfileSchema = new Schema<IApplicantProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    slogan: { type: String, trim: true },
    profilePictureURL: { type: String },
    location: { type: Schema.Types.Mixed },
    phoneNumber: { type: String },
    documents: { type: [ApplicantDocumentSchema], default: [] },
    membershipSince: { type: Date, required: true, default: Date.now },
    digestSettings: {
      enabled: { type: Boolean, required: true, default: true },
      frequency: {
        type: String,
        enum: ['daily', 'weekly'],
        required: true,
        default: 'weekly',
      },
    },
  },
  { versionKey: false },
);

ApplicantProfileSchema.index({ userId: 1 }, { unique: true });

export const ApplicantProfile = mongoose.model<IApplicantProfile>(
  'ApplicantProfile',
  ApplicantProfileSchema,
);
