/**
 * @fileoverview TypeScript interfaces for the company-applications feature domain.
 */

import type { DocumentType } from './application';
import type { LocationValue } from '@/models/location';

export const CompanyStage = {
  New: 'New',
  Reviewing: 'Reviewing',
  Interview: 'Interview',
  Offer: 'Offer',
  Rejected: 'Rejected',
  Withdrawn: 'Withdrawn',
} as const;
export type CompanyStage = (typeof CompanyStage)[keyof typeof CompanyStage];

export interface ApplicantDocument {
  id: string;
  documentType: DocumentType;
  fileName: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
}

export interface ApplicantInfo {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  profilePictureURL?: string;
  location?: LocationValue;
}

export interface IncomingApplicationItem {
  applicationId: string;
  companyStage: CompanyStage;
  submittedAt: string;
  applicant: ApplicantInfo;
  documents: ApplicantDocument[];
}
