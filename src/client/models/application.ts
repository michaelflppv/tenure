import type { Appointment } from './appointment';
import type { ContractType, WorkArrangement } from './jobPosting';
import type { LocationValue } from '@/models/location';

export const ApplicationStage = {
  Saved: 'Saved',
  Applied: 'Applied',
  Interview: 'Interview',
  Offer: 'Offer',
  Rejected: 'Rejected',
  Accepted: 'Accepted',
} as const;
export type ApplicationStage = (typeof ApplicationStage)[keyof typeof ApplicationStage];

export const APPLICATION_STAGES = [
  ApplicationStage.Saved,
  ApplicationStage.Applied,
  ApplicationStage.Interview,
  ApplicationStage.Offer,
  ApplicationStage.Rejected,
  ApplicationStage.Accepted,
] as const;

export const DocumentType = {
  CV: 'CV',
  CoverLetter: 'CoverLetter',
  EducationCertificate: 'EducationCertificate',
  LanguageCertificate: 'LanguageCertificate',
  RecommendationLetter: 'RecommendationLetter',
  Other: 'Other',
} as const;
export type DocumentType = (typeof DocumentType)[keyof typeof DocumentType];

/** Human-readable labels for DocumentType values. */
export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  [DocumentType.CV]: 'CV / Resume',
  [DocumentType.CoverLetter]: 'Cover Letter',
  [DocumentType.EducationCertificate]: 'Education Certificate',
  [DocumentType.LanguageCertificate]: 'Language Certificate',
  [DocumentType.RecommendationLetter]: 'Recommendation Letter',
  [DocumentType.Other]: 'Other Document',
};

export interface Application {
  id: string;
  jobPostingId: string;
  companyId: string;
  companyName: string;
  jobTitle: string;
  location?: LocationValue;
  contractType?: ContractType;
  workArrangement?: WorkArrangement;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  applicantStage: ApplicationStage;
  userNotes?: string;
  submittedAt?: string;
  updatedAt: string;
  hasAppointment?: boolean;
}

export interface ApplicationDetail extends Application {
  jobDescription?: string;
  benefits?: string[];
  startDate?: string;
  appointments: Appointment[];
  companyStage?: string;
  hasOffer?: boolean;
  companyContactEmail?: string;
}

export interface InterviewInvitationApplication extends Application {
  companyContactEmail?: string;
}

export interface InterviewInvitation {
  application: InterviewInvitationApplication;
  appointment: Appointment;
}

export interface ApplicationDocument {
  id: string;
  applicationId: string;
  documentType: DocumentType;
  fileName: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
}
