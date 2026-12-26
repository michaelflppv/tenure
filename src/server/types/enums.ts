/**
 * @fileoverview Shared string enumerations for the Tenure domain.
 */

/** Discriminates Applicant users from Company users throughout the system. */
export enum UserRole {
  Applicant = 'Applicant',
  Company = 'Company',
}

/** Employment contract classification for a {@link JobPosting}. */
export enum ContractType {
  FullTime = 'FullTime',
  PartTime = 'PartTime',
  Internship = 'Internship',
  WorkingStudent = 'WorkingStudent',
  Contract = 'Contract',
}

/** Physical presence requirement for a {@link JobPosting}. */
export enum WorkArrangement {
  OnSite = 'OnSite',
  Remote = 'Remote',
  Hybrid = 'Hybrid',
}

/** Document format used when a Company imports a job posting from an uploaded file. */
export enum ImportSource {
  TXT = 'TXT',
  Docs = 'Docs',
  PDF = 'PDF',
}

/** Lifecycle state of a {@link JobPosting}. **/
export enum JobPostingStatus {
  Draft = 'Draft',
  Active = 'Active',
  Closed = 'Closed',
  Archived = 'Archived',
}

/**
 * Kanban stage self-reported by the applicant on their board.
 * Controls the applicant's card position.
 */
export enum ApplicantStage {
  Saved = 'Saved',
  Applied = 'Applied',
  Interview = 'Interview',
  Offer = 'Offer',
  Accepted = 'Accepted',
  Rejected = 'Rejected',
}

/** Formal recruitment status set by the company through their pipeline tracker. */
export enum CompanyStage {
  New = 'New',
  Reviewing = 'Reviewing',
  Interview = 'Interview',
  Offer = 'Offer',
  Rejected = 'Rejected',
  Withdrawn = 'Withdrawn',
}

/** Subscription tier available to both Applicant and Company users. */
export enum PlanType {
  Free = 'Free',
  Premium = 'Premium',
}

/** Billing lifecycle state of an {@link ApplicantSubscription} or {@link CompanySubscription}. Mirrors Stripe subscription statuses. */
export enum SubscriptionStatus {
  Active = 'Active',
  PastDue = 'PastDue',
  Cancelled = 'Cancelled',
  Expired = 'Expired',
  Incomplete = 'Incomplete',
}

/** Classifies a Stripe Checkout session for fulfillment routing. */
export enum PurchaseType {
  CompanySubscription = 'CompanySubscription',
  ApplicantSubscription = 'ApplicantSubscription',
  JobPromotion = 'JobPromotion',
}

/** Duration tier for a one-time job posting promotion purchase. */
export enum PromotionDuration {
  Days14 = '14',
  Days31 = '31',
  Days60 = '60',
}

/** Industry / functional area classification for a {@link JobPosting}. */
export enum JobField {
  IT = 'IT',
  Marketing = 'Marketing',
  HR = 'HR',
  Consulting = 'Consulting',
  ProductManagement = 'ProductManagement',
  Finance = 'Finance',
  Sales = 'Sales',
  Design = 'Design',
  Operations = 'Operations',
  Other = 'Other',
}

/** Experience-level classification for a {@link JobPosting}. */
export enum SeniorityLevel {
  Internship = 'Internship',
  EntryLevel = 'EntryLevel',
  Junior = 'Junior',
  MidLevel = 'MidLevel',
  Senior = 'Senior',
  Lead = 'Lead',
  Manager = 'Manager',
  Director = 'Director',
  Other = 'Other',
}

/** Pay-period classification for salary figures on a {@link JobPosting}. */
export enum SalaryPeriod {
  Yearly = 'Yearly',
  Monthly = 'Monthly',
  Hourly = 'Hourly',
}

/** Frequency at which a news digest email is sent to an applicant for a tracked company. */
export enum DigestInterval {
  Daily = 'daily',
  Weekly = 'weekly',
}

/** Categorises an {@link ApplicationDocument} in the job application. */
export enum DocumentType {
  CV = 'CV',
  CoverLetter = 'CoverLetter',
  EducationCertificate = 'EducationCertificate',
  LanguageCertificate = 'LanguageCertificate',
  RecommendationLetter = 'RecommendationLetter',
  Other = 'Other',
}
