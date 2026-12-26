/**
 * @fileoverview Shared hook for fetching and sorting public job postings.
 */

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { postingKeys, searchKeys } from '@/lib/queryKeys.ts';
import { fetchPostings } from '@/api/jobPosting.ts';
import { interpretQuery } from '@/api/search.ts';
import { PostingSortField } from '@/models/jobPosting';
import type { PublicJobPosting as JobPosting, PostingFilters } from '@/models/jobPosting';

/**
 * Sorts a postings array by the given field.
 * Promoted postings are always placed first regardless of sort order.
 */
function sortPostings(postings: JobPosting[], sortField: PostingSortField): JobPosting[] {
  const promoted = postings.filter(p => p.isPromoted);
  const regular = postings.filter(p => !p.isPromoted);

  const compare = (a: JobPosting, b: JobPosting): number => {
    switch (sortField) {
      case PostingSortField.SalaryDesc: {
        const aVal = a.salaryMax ?? a.salaryMin ?? -1;
        const bVal = b.salaryMax ?? b.salaryMin ?? -1;
        if (aVal === -1 && bVal === -1) return 0;
        if (aVal === -1) return 1;
        if (bVal === -1) return -1;
        return bVal - aVal;
      }
      case PostingSortField.SalaryAsc: {
        const aVal = a.salaryMin ?? a.salaryMax ?? -1;
        const bVal = b.salaryMin ?? b.salaryMax ?? -1;
        if (aVal === -1 && bVal === -1) return 0;
        if (aVal === -1) return 1;
        if (bVal === -1) return -1;
        return aVal - bVal;
      }
      case PostingSortField.TitleAsc:
        return a.title.localeCompare(b.title);
      default:
        return 0;
    }
  };

  return [...promoted.sort(compare), ...regular.sort(compare)];
}

/**
 * Fetches job postings filtered by the supplied criteria and sorted client-side.
 *
 * @param filters - Active filter values; pass an empty object for no filtering.
 * @param sortField - Client-side sort order applied after the server response arrives.
 */
export function useJobSearch(
  filters: PostingFilters,
  sortField: PostingSortField = PostingSortField.Default,
) {
  const rawQuery = filters.query?.trim() ?? '';

  const { data: interpreted } = useQuery({
    queryKey: searchKeys.interpret(rawQuery),
    queryFn: () => interpretQuery(rawQuery),
    enabled: rawQuery.length >= 2,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const effectiveFilters = useMemo((): PostingFilters => {
    if (!interpreted || rawQuery.length < 2) return filters;

    const base: PostingFilters = {};

    const keyword = interpreted.keywords.join(' ') || rawQuery;
    if (keyword) base.query = keyword;

    if (filters.location) {
      base.location = filters.location;
    } else if (interpreted.location) {
      base.location = interpreted.location;
    }

    if (filters.contractType) {
      base.contractType = filters.contractType;
    } else if (interpreted.contractTypes.length > 0) {
      base.contractType = interpreted.contractTypes[0];
    }

    if (filters.workArrangement) {
      base.workArrangement = filters.workArrangement;
    } else if (interpreted.workArrangements.length > 0) {
      base.workArrangement = interpreted.workArrangements[0];
    }

    if (filters.salaryMin != null) {
      base.salaryMin = filters.salaryMin;
    } else if (interpreted.salaryMin != null) {
      base.salaryMin = interpreted.salaryMin;
    }

    if (filters.salaryMax != null) {
      base.salaryMax = filters.salaryMax;
    } else if (interpreted.salaryMax != null) {
      base.salaryMax = interpreted.salaryMax;
    }

    return base;
  }, [filters, interpreted, rawQuery]);

  const { data, ...rest } = useQuery({
    queryKey: postingKeys.list(effectiveFilters),
    queryFn: () => fetchPostings(effectiveFilters),
    staleTime: 1000 * 60,
  });

  const sorted = useMemo(() => sortPostings(data ?? [], sortField), [data, sortField]);

  return { data: sorted, ...rest };
}
