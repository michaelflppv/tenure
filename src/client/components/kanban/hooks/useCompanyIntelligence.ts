/**
 * @fileoverview TanStack Query hooks for company-scoped news and AI summary intelligence.
 */

import { useQuery } from '@tanstack/react-query';
import { fetchCompanyNews, fetchCompanyNewsSummary } from '@/api/company';

/**
 * Fetches company news articles by companyId.
 *
 * The `/news` endpoint serves Applicants (any company) and the company that owns
 * the id (its own Overview tab); it 401/403s for guests and other companies.
 *
 * @param companyId - The company whose news should be fetched, or null.
 * @param enabled - Whether the current caller is allowed to fetch. Callers pass false to
 *   suppress a request that would be guaranteed to fail (e.g. a guest, or a company viewing
 *   another company)
 */
export function useCompanyNews(companyId: string | null, enabled: boolean = true) {
  return useQuery({
    queryKey: ['companies', 'news', companyId],
    queryFn: () => fetchCompanyNews(companyId!),
    enabled: !!companyId && enabled,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Fetches the AI-generated news summary for a company by companyId.
 *
 * The `/news/summary` endpoint serves Premium Applicants and the company that owns
 * the id (its own Overview tab); it 403s for non-Premium Applicants.
 *
 * @param companyId - The company whose summary should be fetched, or null.
 * @param enabled - Whether the current caller is allowed to fetch. Callers pass false to
 *   suppress a request that would be guaranteed to fail (e.g. a non-Premium Applicant),
 *   rather than firing it.
 */
export function useCompanyNewsSummary(companyId: string | null, enabled: boolean = true) {
  return useQuery({
    queryKey: ['companies', 'news-summary', companyId],
    queryFn: () => fetchCompanyNewsSummary(companyId!),
    enabled: !!companyId && enabled,
    staleTime: 1000 * 60 * 10,
  });
}
