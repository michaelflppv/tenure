import { useQuery } from '@tanstack/react-query';
import { applicationKeys } from '@/lib/queryKeys.ts';
import { fetchApplicationDetail } from '@/api/application.ts';

/** Fetches full application detail when an application is selected on the board. */
export function useApplicationDetail(id: string | null) {
  return useQuery({
    queryKey: applicationKeys.detail(id ?? ''),
    queryFn: () => fetchApplicationDetail(id!),
    enabled: !!id,
    staleTime: 1000 * 60,
  });
}
