/** @fileoverview Filter panel for the company job postings list. */

import { type ReactNode, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { INPUT_CLS } from '@/components/company/types';
import { SECTION_LABEL_CLS } from '@/components/kanban/types';
import {
  ContractType,
  WorkArrangement,
  JobField,
  SeniorityLevel,
  CONTRACT_TYPE_LABELS,
  WORK_ARRANGEMENT_LABELS,
  JOB_FIELD_LABELS,
  SENIORITY_LEVEL_LABELS,
} from '@/models/jobPosting';

/**
 * Filter state for the company job postings list.
 *
 * @property status          - Optional posting status filter; Closed is intentionally excluded.
 * @property contractType    - Optional contract type filter.
 * @property workArrangement - Optional work arrangement filter.
 * @property jobField        - Optional job field filter.
 * @property seniorityLevel  - Optional seniority level filter.
 * @property location        - Optional case-insensitive location substring, matched by the caller.
 * @property sortBy          - Primary sort key applied to the filtered result set, by createdAt.
 */
export interface PostingsFilters {
  status?: 'Active' | 'Draft' | 'Archived';
  contractType?: ContractType;
  workArrangement?: WorkArrangement;
  jobField?: JobField;
  seniorityLevel?: SeniorityLevel;
  location?: string;
  sortBy: 'date-desc' | 'date-asc';
}

const STATUS_OPTIONS: { value: NonNullable<PostingsFilters['status']>; label: string }[] = [
  { value: 'Active', label: 'Active' },
  { value: 'Draft', label: 'Draft' },
  { value: 'Archived', label: 'Archived' },
];

const contractTypeOptions = Object.values(ContractType).map(value => ({
  value,
  label: CONTRACT_TYPE_LABELS[value],
}));

const workArrangementOptions = Object.values(WorkArrangement).map(value => ({
  value,
  label: WORK_ARRANGEMENT_LABELS[value],
}));

const jobFieldOptions = Object.values(JobField).map(value => ({
  value,
  label: JOB_FIELD_LABELS[value],
}));

const seniorityLevelOptions = Object.values(SeniorityLevel).map(value => ({
  value,
  label: SENIORITY_LEVEL_LABELS[value],
}));

const SORT_OPTIONS: { value: PostingsFilters['sortBy']; label: string }[] = [
  { value: 'date-desc', label: 'Newest first' },
  { value: 'date-asc', label: 'Oldest first' },
];

interface SectionHeadingProps {
  children: ReactNode;
}

/** Renders a labelled section heading inside the panel. */
function SectionHeading({ children }: SectionHeadingProps) {
  return <h3 className={cn(SECTION_LABEL_CLS, 'mb-2')}>{children}</h3>;
}

interface PostingsFilterPanelProps {
  /** Whether the panel is currently visible. */
  isOpen: boolean;
  /** Called when the user dismisses the panel (close button, scrim click, or Escape). */
  onClose: () => void;
  /** Current filter state owned by the caller. */
  filters: PostingsFilters;
  /** Called with the updated filter state whenever the user changes a control. */
  onChange: (filters: PostingsFilters) => void;
}

/**
 * Slide-in filter panel for the company job postings list.
 *
 * @param props - See {@link PostingsFilterPanelProps}.
 */
export function PostingsFilterPanel({
  isOpen,
  onClose,
  filters,
  onChange,
}: PostingsFilterPanelProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  function handleReset() {
    onChange({ sortBy: 'date-desc' });
  }

  const hasActiveFilters = Boolean(
    filters.status ||
    filters.contractType ||
    filters.workArrangement ||
    filters.jobField ||
    filters.seniorityLevel ||
    filters.location,
  );

  const panelMotionProps = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0 },
      }
    : {
        initial: { x: '100%' },
        animate: { x: 0 },
        exit: { x: '100%' },
        transition: { type: 'spring' as const, stiffness: 300, damping: 30 },
      };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="postings-filter-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.25 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.aside
            key="postings-filter-panel"
            {...panelMotionProps}
            className="border-border bg-paper fixed top-0 right-0 z-50 flex h-full w-90 flex-col border-l"
            aria-label="Filter job postings"
          >
            {/* Header */}
            <div className="border-border flex items-center justify-between border-b px-5 py-4">
              <h2 className="font-display text-ink text-base font-semibold">Filter Postings</h2>
              <button
                onClick={onClose}
                className={cn(
                  'font-display text-smoke hover:bg-sand hover:text-ink rounded-full px-2 py-1 text-xs transition-colors',
                  FOCUS_RING_CLS,
                )}
                aria-label="Close filter panel"
              >
                [ ✕ ]
              </button>
            </div>

            {/* Controls */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <div className="flex flex-col gap-6">
                {/* Status filter */}
                <section>
                  <SectionHeading>Status</SectionHeading>
                  <select
                    value={filters.status ?? ''}
                    onChange={e =>
                      onChange({
                        ...filters,
                        status: (e.target.value as PostingsFilters['status']) || undefined,
                      })
                    }
                    className={cn(INPUT_CLS, 'rounded-lg')}
                    aria-label="Filter by status"
                  >
                    <option value="">All statuses</option>
                    {STATUS_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </section>

                {/* Contract type filter */}
                <section>
                  <SectionHeading>Contract type</SectionHeading>
                  <select
                    value={filters.contractType ?? ''}
                    onChange={e =>
                      onChange({
                        ...filters,
                        contractType: (e.target.value as ContractType) || undefined,
                      })
                    }
                    className={cn(INPUT_CLS, 'rounded-lg')}
                    aria-label="Filter by contract type"
                  >
                    <option value="">All contract types</option>
                    {contractTypeOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </section>

                {/* Work arrangement filter */}
                <section>
                  <SectionHeading>Work arrangement</SectionHeading>
                  <select
                    value={filters.workArrangement ?? ''}
                    onChange={e =>
                      onChange({
                        ...filters,
                        workArrangement: (e.target.value as WorkArrangement) || undefined,
                      })
                    }
                    className={cn(INPUT_CLS, 'rounded-lg')}
                    aria-label="Filter by work arrangement"
                  >
                    <option value="">All arrangements</option>
                    {workArrangementOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </section>

                {/* Job field filter */}
                <section>
                  <SectionHeading>Job field</SectionHeading>
                  <select
                    value={filters.jobField ?? ''}
                    onChange={e =>
                      onChange({
                        ...filters,
                        jobField: (e.target.value as JobField) || undefined,
                      })
                    }
                    className={cn(INPUT_CLS, 'rounded-lg')}
                    aria-label="Filter by job field"
                  >
                    <option value="">All fields</option>
                    {jobFieldOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </section>

                {/* Seniority level filter */}
                <section>
                  <SectionHeading>Seniority level</SectionHeading>
                  <select
                    value={filters.seniorityLevel ?? ''}
                    onChange={e =>
                      onChange({
                        ...filters,
                        seniorityLevel: (e.target.value as SeniorityLevel) || undefined,
                      })
                    }
                    className={cn(INPUT_CLS, 'rounded-lg')}
                    aria-label="Filter by seniority level"
                  >
                    <option value="">All levels</option>
                    {seniorityLevelOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </section>

                {/* Location filter */}
                <section>
                  <SectionHeading>Location</SectionHeading>
                  <input
                    type="text"
                    value={filters.location ?? ''}
                    onChange={e =>
                      onChange({
                        ...filters,
                        location: e.target.value || undefined,
                      })
                    }
                    placeholder="City or country"
                    className={cn(INPUT_CLS, 'rounded-lg')}
                    aria-label="Filter by location"
                  />
                </section>

                {/* Sort order */}
                <section>
                  <SectionHeading>Sort</SectionHeading>
                  <select
                    value={filters.sortBy}
                    onChange={e =>
                      onChange({
                        ...filters,
                        sortBy: e.target.value as PostingsFilters['sortBy'],
                      })
                    }
                    className={cn(INPUT_CLS, 'rounded-lg')}
                    aria-label="Sort postings"
                  >
                    {SORT_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </section>
              </div>
            </div>

            {/* Footer */}
            <div className="border-border border-t px-5 py-4">
              <button
                type="button"
                onClick={handleReset}
                disabled={!hasActiveFilters}
                className={cn(
                  'text-smoke hover:text-ink w-full rounded-full py-1 text-sm underline-offset-2 transition-colors hover:underline disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:no-underline',
                  FOCUS_RING_CLS,
                )}
              >
                Reset all filters
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
