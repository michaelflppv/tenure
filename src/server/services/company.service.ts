/**
 * @fileoverview Business logic for company profile lookups.
 */

import { CompanyProfile } from '../models/index.js';
import { AppError } from '../types/errors.js';

/** Public-facing shape returned by {@link getCompanyProfile}. */
export interface CompanyProfilePublic {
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

/**
 * Retrieves the public company profile for the given company.
 *
 * @param companyId - The company JobPosting.companyId`.
 * @returns A {@link CompanyProfilePublic} object.
 * @throws {@link AppError} with code `PROFILE_NOT_FOUND` if no profile exists.
 */
export async function getCompanyProfile(companyId: string): Promise<CompanyProfilePublic> {
  const profile = await CompanyProfile.findOne({ userId: companyId }).lean();
  if (!profile) {
    throw new AppError('PROFILE_NOT_FOUND', 'Company profile not found.', 404);
  }

  const result: CompanyProfilePublic = {
    id: String(profile._id),
    companyName: profile.companyName,
  };
  if (profile.industry) result.industry = profile.industry;
  if (profile.headquarterLocation) result.headquarterLocation = profile.headquarterLocation;
  if (profile.employeeRange) result.employeeRange = profile.employeeRange;
  if (profile.websiteURL) result.websiteURL = profile.websiteURL;
  if (profile.description) result.description = profile.description;
  if (profile.logoURL) result.logoURL = profile.logoURL;
  if (profile.bannerImageURL) result.bannerImageURL = profile.bannerImageURL;

  return result;
}
