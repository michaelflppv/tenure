/**
 * @fileoverview TypeScript models for the applicant profile domain.
 */

import { type DocumentType } from './application';
import type { LocationObject, LocationValue } from '@/models/location';

/** Metadata for a document uploaded by an applicant. */
export interface ApplicantProfileDocument {
  id: string;
  documentType: DocumentType;
  fileName: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
}

export type ApplicantLocation = LocationObject;
export type ApplicantLocationValue = LocationValue;

/** Applicant profile data returned by the backend API. */
export interface ApplicantProfile {
  userId: string;
  firstName: string;
  lastName: string;
  slogan?: string;
  profilePictureURL?: string;
  location?: ApplicantLocationValue;
  documents?: ApplicantProfileDocument[];
}

/** Fields the applicant can edit. All fields are optional — send only what changed. */
export interface UpdateApplicantProfile {
  firstName?: string;
  lastName?: string;
  slogan?: string;
  phoneNumber?: string;
  location?: ApplicantLocationValue;
  /** Uploaded picture URL from {@link uploadFile}; send an empty string to clear it. */
  profilePictureURL?: string;
}
