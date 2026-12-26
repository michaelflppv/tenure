import { z } from 'zod';
import type { ApplicantProfile } from './applicantProfile';

export const UserRole = {
  Applicant: 'Applicant',
  Company: 'Company',
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export interface User {
  userId: string;
  userRole: UserRole;
  email: string;
  phoneNumber?: string;
  createdAt?: string;
  profile?: ApplicantProfile | CompanyProfile | null;
}

export interface CompanyProfile {
  userId: string;
  companyName: string;
  industry?: string;
  headquarterLocation?: string;
  websiteURL?: string;
  description?: string;
  employeeRange?: string;
  logoURL?: string;
  bannerImageURL?: string;
}

export interface PublicCompanyProfile {
  id: string;
  companyName: string;
  industry?: string;
  headquarterLocation?: string;
  employeeRange?: string;
  websiteURL?: string;
  description?: string;
  logoURL?: string;
  bannerImageURL?: string;
}

/** Checks whether an unknown profile payload has the applicant profile shape. */
export function isApplicantProfile(profile: unknown): profile is ApplicantProfile {
  return (
    typeof profile === 'object' &&
    profile !== null &&
    'firstName' in profile &&
    'lastName' in profile
  );
}

/** Checks whether an unknown profile payload has the company profile shape. */
export function isCompanyProfile(profile: unknown): profile is CompanyProfile {
  return typeof profile === 'object' && profile !== null && 'companyName' in profile;
}

export const ApplicantRegisterSchema = z.object({
  userRole: z.literal(UserRole.Applicant),
  email: z.email(),
  password: z.string().min(8),
  firstName: z.string().min(1, { message: 'First name is required' }),
  lastName: z.string().min(1, { message: 'Last name is required' }),
});

export const CompanyRegisterSchema = z.object({
  userRole: z.literal(UserRole.Company),
  email: z.email(),
  password: z.string().min(8),
  companyName: z.string().min(1, { message: 'Company name is required' }),
  industry: z.string().min(1, { message: 'Industry is required' }),
});

export const RegisterSchema = z.discriminatedUnion('userRole', [
  ApplicantRegisterSchema,
  CompanyRegisterSchema,
]);

export const LoginSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

export type RegisterPayload = z.infer<typeof RegisterSchema>;
export type LoginPayload = z.infer<typeof LoginSchema>;
