/**
 * @fileoverview TanStack Query hook for fetching the full detail of a single job posting.
 */

import { useQuery } from '@tanstack/react-query';
import { postingKeys } from '@/lib/queryKeys.ts';
import { fetchPostingDetail } from '@/api/jobPosting.ts';

/** Fetches full detail for a single job posting. Returns null data while postingId is null. */
export function usePostingDetail(postingId: string | null) {
  return useQuery({
    queryKey: postingKeys.detail(postingId ?? ''),
    queryFn: () => fetchPostingDetail(postingId!),
    enabled: !!postingId,
    staleTime: 1000 * 60 * 5,
  });
}
