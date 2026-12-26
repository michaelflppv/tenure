/**
 * @fileoverview Role-aware route targets for public landing-page calls to action.
 */

import type { User } from '@/models/auth';
import { UserRole } from '@/models/auth';

export interface LandingHrefOptions {
  unauthenticated: string;
  applicant: string;
  company: string;
}

const APPLICANT_BOARD = '/applicant';
const APPLICANT_COMPARE = '/applicant/compare';
const APPLICANT_REGISTER = '/register?role=applicant';
const APPLICANT_SUBSCRIPTION = '/applicant/subscription';
const COMPANY_PROFILE = '/company/profile';
const COMPANY_REGISTER = '/register?role=company';
const COMPANY_POSTING = '/create-job-posting';
const COMPANY_POSTINGS = '/company/postings';
const COMPANY_ANALYTICS = '/company/analytics';
const COMPANY_SUBSCRIPTION = '/company/subscription';

export const LANDING_HREFS = {
  applicantBoard: {
    unauthenticated: APPLICANT_BOARD,
    applicant: APPLICANT_BOARD,
    company: COMPANY_PROFILE,
  },
  applicantCompare: {
    unauthenticated: APPLICANT_COMPARE,
    applicant: APPLICANT_COMPARE,
    company: COMPANY_PROFILE,
  },
  applicantRegistration: {
    unauthenticated: APPLICANT_REGISTER,
    applicant: APPLICANT_BOARD,
    company: COMPANY_PROFILE,
  },
  applicantSubscription: {
    unauthenticated: APPLICANT_REGISTER,
    applicant: APPLICANT_SUBSCRIPTION,
    company: COMPANY_SUBSCRIPTION,
  },
  companyRegistration: {
    unauthenticated: COMPANY_REGISTER,
    applicant: APPLICANT_BOARD,
    company: COMPANY_PROFILE,
  },
  companyPosting: {
    unauthenticated: COMPANY_REGISTER,
    applicant: APPLICANT_BOARD,
    company: COMPANY_POSTING,
  },
  companyPostings: {
    unauthenticated: COMPANY_REGISTER,
    applicant: APPLICANT_BOARD,
    company: COMPANY_POSTINGS,
  },
  companyAnalytics: {
    unauthenticated: COMPANY_REGISTER,
    applicant: APPLICANT_BOARD,
    company: COMPANY_ANALYTICS,
  },
  companySubscription: {
    unauthenticated: COMPANY_REGISTER,
    applicant: APPLICANT_SUBSCRIPTION,
    company: COMPANY_SUBSCRIPTION,
  },
} satisfies Record<string, LandingHrefOptions>;

/**
 * Selects the correct landing destination for the current authentication state.
 *
 * @param user - Current authenticated user, or nullish for guests.
 * @param opts - Candidate destinations for guest, applicant, and company states.
 * @returns The href that should be used for the active user state.
 */
export function resolveLandingHref(
  user: User | null | undefined,
  opts: LandingHrefOptions,
): string {
  if (!user) return opts.unauthenticated;
  return user.userRole === UserRole.Applicant ? opts.applicant : opts.company;
}
