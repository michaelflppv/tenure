/**
 * @fileoverview TanStack Query hook for fetching a company's public profile.
 */

import { useQuery } from '@tanstack/react-query';
import { companyKeys } from '@/lib/queryKeys.ts';
import { fetchCompanyProfile } from '@/api/company.ts';

/** Fetches the public company profile for the given companyId. */
export function useCompanyProfile(companyId: string | null) {
  return useQuery({
    queryKey: companyKeys.detail(companyId ?? ''),
    queryFn: () => fetchCompanyProfile(companyId!),
    enabled: !!companyId,
    staleTime: 1000 * 60 * 10,
  });
}
