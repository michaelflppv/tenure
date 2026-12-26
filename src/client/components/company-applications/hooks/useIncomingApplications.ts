/**
 * @fileoverview TanStack Query hook that fetches submitted applications for a given
 * job posting on behalf of the authenticated company user.
 */

import { useQuery } from '@tanstack/react-query';
import { fetchIncomingApplications } from '@/api/companyApplications.ts';
import { companyApplicationKeys } from '@/lib/queryKeys.ts';
import type { IncomingApplicationItem } from '@/models/companyApplications';

/**
 * Fetches submitted applications for a job posting when the card is expanded.
 *
 * @param postingId - The job posting ID.
 * @param enabled   - Pass the card's expanded state; the query is skipped when false.
 */
export function useIncomingApplications(
  postingId: string,
  enabled: boolean,
): {
  data: IncomingApplicationItem[];
  isLoading: boolean;
  isError: boolean;
} {
  const { data, isLoading, isError } = useQuery({
    queryKey: companyApplicationKeys.list(postingId),
    queryFn: () => fetchIncomingApplications(postingId),
    enabled,
    staleTime: 30_000,
  });

  return { data: data ?? [], isLoading, isError };
}
