import { useCallback, useMemo, useRef, useState } from 'react';
import { useJobSearch } from '@/components/kanban/hooks/useJobSearch';
import { useBoardStore } from '@/store/boardStore.ts';
import { PostingCard } from '@/components/kanban/PostingCard';
import { PostingFilterPanel } from '@/components/kanban/PostingFilterPanel';
import { PostingSortField, POSTING_SORT_LABELS } from '@/components/kanban/types';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu.tsx';
import { cn, FOCUS_RING_CLS } from '@/lib/utils.ts';
import { Skeleton } from '@/components/ui/skeleton';

/** Skeleton placeholder shown while postings are loading. */
function PostingCardSkeleton() {
  return (
    <div className="bg-card border-border flex min-h-18 flex-col gap-2 rounded-lg border p-3">
      <Skeleton className="h-3 w-3/4" />
      <Skeleton className="h-2.5 w-1/2" />
      <Skeleton className="mt-1 h-2 w-2/3" />
    </div>
  );
}

/** The leftmost discovery panel showing job postings that can be dragged onto the board. */
export function JobSearchPanel() {
  const setSearchFilters = useBoardStore(s => s.setSearchFilters);
  const searchFilters = useBoardStore(s => s.searchFilters);
  const cards = useBoardStore(s => s.cards);

  const [sortField, setSortField] = useState<PostingSortField>(PostingSortField.Default);
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);

  const { data: postings, isLoading } = useJobSearch(sortField);
  const savedPostingIds = useMemo(
    () =>
      new Set(
        Object.values(cards).flatMap(list => list.map(application => application.jobPostingId)),
      ),
    [cards],
  );
  const visiblePostings = useMemo(
    () => postings.filter(posting => !savedPostingIds.has(posting.id)),
    [postings, savedPostingIds],
  );

  const [queryInput, setQueryInput] = useState(searchFilters.query ?? '');
  const queryDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleQueryChange = useCallback(
    (value: string) => {
      setQueryInput(value);
      if (queryDebounceRef.current) clearTimeout(queryDebounceRef.current);
      queryDebounceRef.current = setTimeout(() => {
        setSearchFilters({ ...searchFilters, query: value || undefined });
      }, 300);
    },
    [searchFilters, setSearchFilters],
  );

  return (
    <>
      <div className="bg-background border-border flex w-72 shrink-0 flex-col gap-4 border-r p-4">
        <div className="border-border flex items-start justify-between gap-2 border-b pb-3">
          <div className="min-w-0">
            <h2 className="font-display text-xs font-semibold tracking-widest text-[#121212] uppercase">
              Job Search
            </h2>
            <p className="mt-1 text-xs leading-snug text-[#616161]">
              Drag a posting onto the board to track it
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  'font-display hover:bg-sand rounded-full px-2.5 py-1.5 text-xs font-medium tracking-wide text-[#616161] transition-colors hover:text-[#121212]',
                  FOCUS_RING_CLS,
                  sortField !== PostingSortField.Default && 'text-[#121212]',
                )}
                aria-label="Sort postings"
              >
                Sort
              </DropdownMenuTrigger>
              <DropdownMenuContent side="bottom" align="end" className="w-max min-w-44">
                {(Object.values(PostingSortField) as PostingSortField[]).map(field => (
                  <DropdownMenuItem
                    key={field}
                    onClick={() => setSortField(field)}
                    className={cn(
                      'font-display text-xs tracking-wide whitespace-nowrap',
                      sortField === field && 'font-semibold text-[#121212]',
                    )}
                  >
                    {POSTING_SORT_LABELS[field]}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <button
              onClick={() => setIsFilterPanelOpen(true)}
              className={cn(
                'font-display hover:bg-sand rounded-full px-2.5 py-1.5 text-xs font-medium tracking-wide text-[#616161] transition-colors hover:text-[#121212]',
                FOCUS_RING_CLS,
              )}
              aria-label="Filter postings"
            >
              Filters
            </button>
          </div>
        </div>

        {/* Search input */}
        <input
          type="text"
          value={queryInput}
          onChange={e => handleQueryChange(e.target.value)}
          placeholder="Search jobs…"
          aria-label="Search jobs"
          className={cn(
            'border-border bg-sand w-full rounded-lg border px-3 py-2 text-sm text-[#121212] transition-colors placeholder:text-[#616161] hover:border-[#616161]',
            FOCUS_RING_CLS,
          )}
        />

        {/* Posting list */}
        <div className="flex flex-1 flex-col gap-2 overflow-y-auto">
          {isLoading ? (
            <>
              <PostingCardSkeleton />
              <PostingCardSkeleton />
              <PostingCardSkeleton />
            </>
          ) : visiblePostings.length === 0 ? (
            <p className="font-display py-8 text-center text-xs tracking-wide text-[#616161]">
              No postings match your search
            </p>
          ) : (
            visiblePostings.map(posting => <PostingCard key={posting.id} posting={posting} />)
          )}
        </div>
      </div>

      {/* Filter panel, rendered outside the sidebar div so it can cover full viewport */}
      <PostingFilterPanel isOpen={isFilterPanelOpen} onClose={() => setIsFilterPanelOpen(false)} />
    </>
  );
}
