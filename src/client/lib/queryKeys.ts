import type { PostingFilters } from '../models/jobPosting';

export const userKeys = {
  /** Key for the authenticated user record fetched from /auth/me. */
  current: ['user'] as const,
};

export const applicationKeys = {
  all: ['applications'] as const,
  /** Key for the paginated/full list of the current user's applications. */
  list: () => ['applications', 'list'] as const,
  /** Key for a single application's full detail. */
  detail: (id: string) => ['applications', 'detail', id] as const,
  /** Key for applicant-visible company-sent interview invitations. */
  interviewInvitations: () => ['applications', 'interview-invitations'] as const,
  /** Key for the document metadata list of a single application. */
  documents: (id: string) => ['applications', 'documents', id] as const,
};

export const jobComparisonKeys = {
  /** Key for the role selection used by the job comparison page. */
  selection: () => ['job-comparison', 'selection'] as const,
};

export const postingKeys = {
  all: ['postings'] as const,
  /** Key for the postings list including filters. */
  list: (filters?: PostingFilters) => ['postings', 'list', filters ?? {}] as const,
  /** Key for a single posting's detail view. */
  detail: (id: string) => ['postings', 'detail', id] as const,
};

export const companyKeys = {
  all: ['companies'] as const,
  /** Key for a single company profile, used on posting detail and reviews pages. */
  detail: (id: string) => ['companies', 'detail', id] as const,
};

export const searchKeys = {
  all: ['search'] as const,
  /** Key for a NLP query interpretation result. */
  interpret: (query: string) => ['search', 'interpret', query] as const,
};

export const digestSettingsKeys = {
  /** Key for the applicant's platform-level digest settings. Single entry; no scoping. */
  settings: () => ['digest-settings'] as const,
};

export const companyApplicationKeys = {
  /** Key for the submitted applications list for a single posting (company view). */
  list: (postingId: string) => ['company-applications', 'list', postingId] as const,
  /** Key for the appointment draft/sent state for a single application (company view). */
  appointment: (applicationId: string) =>
    ['company-applications', 'appointment', applicationId] as const,
};
