/**
 * @fileoverview Domain-specific display-formatting utilities for the kanban feature.
 */

import type { PublicCompanyProfile } from '@/models/auth';

/**
 * Builds the "industry • location • size" subtitle shown beneath a company name
 * in the detail panels. Returns null when no parts are present so callers can
 * conditionally render.
 *
 * @param profile - The public company profile, or null/undefined while loading.
 */
export function formatCompanySubtitle(
  profile: PublicCompanyProfile | null | undefined,
): string | undefined {
  if (!profile) return undefined;
  const parts: string[] = [];
  if (profile.industry) parts.push(profile.industry);
  if (profile.headquarterLocation) parts.push(profile.headquarterLocation);
  if (profile.employeeRange) parts.push(`${profile.employeeRange} employees`);
  return parts.length > 0 ? parts.join(' • ') : undefined;
}

/**
 * Formats a salary range as a compact display string.
 * Returns null when either bound is absent so callers can conditionally render.
 *
 * @param salaryMin - Lower bound in raw units (e.g. 50000 renders as "50k").
 * @param salaryMax - Upper bound in raw units.
 * @param currency - Currency symbol prefix; defaults to "€".
 */
export function formatSalaryLabel(
  salaryMin: number | null | undefined,
  salaryMax: number | null | undefined,
  currency?: string | null,
): string | null {
  if (salaryMin == null || salaryMax == null) return null;
  return `${currency ?? '€'} ${salaryMin / 1000}k–${salaryMax / 1000}k`;
}
