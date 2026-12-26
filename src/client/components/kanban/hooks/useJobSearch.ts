import { useJobSearch as useJobSearchShared } from '@/hooks/useJobSearch';
import { useBoardStore } from '@/store/boardStore.ts';
import type { PostingSortField } from '@/models/jobPosting';
import { PostingSortField as PostingSortFieldEnum } from '@/models/jobPosting';

/**
 * Fetches and sorts job postings using the board store's active search filters.
 *
 * @param sortField - Client-side sort order. Defaults to the natural server order.
 */
export function useJobSearch(sortField: PostingSortField = PostingSortFieldEnum.Default) {
  const searchFilters = useBoardStore(s => s.searchFilters);
  return useJobSearchShared(searchFilters, sortField);
}
