/**
 * @fileoverview Filter panel for the incoming-applications section of a job posting card.
 */

import { type ReactNode, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { INPUT_CLS } from '@/components/company/types';
import { SECTION_LABEL_CLS } from '@/components/kanban/types';
import { CompanyStage } from '@/models/companyApplications';

/**
 * Filter state for the incoming-applications list.
 *
 * @property stage   - Optional company-pipeline stage filter; when absent all
 *                     stages are shown. Uses {@link CompanyStage} to match the
 *                     `companyStage` field on incoming applications.
 * @property sortBy  - Primary sort key applied to the filtered result set.
 */
export interface IncomingAppFilters {
  stage?: CompanyStage;
  sortBy: 'date-desc' | 'date-asc' | 'name-asc' | 'name-desc';
}

/** Selectable stage options, in pipeline order, matching a company application's `companyStage`. */
const STAGE_OPTIONS = Object.values(CompanyStage);

const STAGE_LABELS: Record<CompanyStage, string> = {
  [CompanyStage.New]: 'New',
  [CompanyStage.Reviewing]: 'Reviewing',
  [CompanyStage.Interview]: 'Interview',
  [CompanyStage.Offer]: 'Offer',
  [CompanyStage.Rejected]: 'Rejected',
  [CompanyStage.Withdrawn]: 'Withdrawn',
};

const SORT_OPTIONS: { value: IncomingAppFilters['sortBy']; label: string }[] = [
  { value: 'date-desc', label: 'Newest first' },
  { value: 'date-asc', label: 'Oldest first' },
  { value: 'name-asc', label: 'Name A → Z' },
  { value: 'name-desc', label: 'Name Z → A' },
];

interface SectionHeadingProps {
  children: ReactNode;
}

/** Renders a labelled section heading inside the panel. */
function SectionHeading({ children }: SectionHeadingProps) {
  return <h3 className={cn(SECTION_LABEL_CLS, 'mb-2')}>{children}</h3>;
}

interface IncomingApplicationFilterPanelProps {
  /** Whether the panel is currently visible. */
  isOpen: boolean;
  /** Called when the user dismisses the panel (close button, scrim click, or Escape). */
  onClose: () => void;
  /** Current filter state owned by the caller. */
  filters: IncomingAppFilters;
  /** Called with the updated filter state whenever the user changes a control. */
  onChange: (filters: IncomingAppFilters) => void;
}

/**
 * Slide-in filter panel for the incoming-applications section of a job posting.
 *
 * @param props - See {@link IncomingApplicationFilterPanelProps}.
 */
export function IncomingApplicationFilterPanel({
  isOpen,
  onClose,
  filters,
  onChange,
}: IncomingApplicationFilterPanelProps) {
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

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="incoming-filter-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.25 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.aside
            key="incoming-filter-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="border-border bg-paper fixed top-0 right-0 z-50 flex h-full w-90 flex-col border-l"
            aria-label="Filter incoming applications"
          >
            {/* Header */}
            <div className="border-border flex items-center justify-between border-b px-5 py-4">
              <h2 className="font-display text-ink text-base font-semibold">Filter Applications</h2>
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
                {/* Stage filter */}
                <section>
                  <SectionHeading>Stage</SectionHeading>
                  <select
                    value={filters.stage ?? ''}
                    onChange={e =>
                      onChange({
                        ...filters,
                        stage: (e.target.value as CompanyStage) || undefined,
                      })
                    }
                    className={cn(INPUT_CLS, 'rounded-lg')}
                    aria-label="Filter by stage"
                  >
                    <option value="">All stages</option>
                    {STAGE_OPTIONS.map(stage => (
                      <option key={stage} value={stage}>
                        {STAGE_LABELS[stage]}
                      </option>
                    ))}
                  </select>
                </section>

                {/* Sort order */}
                <section>
                  <SectionHeading>Sort</SectionHeading>
                  <select
                    value={filters.sortBy}
                    onChange={e =>
                      onChange({
                        ...filters,
                        sortBy: e.target.value as IncomingAppFilters['sortBy'],
                      })
                    }
                    className={cn(INPUT_CLS, 'rounded-lg')}
                    aria-label="Sort applications"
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
                className={cn(
                  'text-smoke hover:text-ink w-full rounded-full py-1 text-sm underline-offset-2 transition-colors hover:underline',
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
