/**
 * @fileoverview Slide-over filter panel for the Kanban job-search column.
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Slider } from '@/components/ui/slider.tsx';
import { cn, FOCUS_RING_CLS } from '@/lib/utils.ts';
import { useBoardStore } from '@/store/boardStore.ts';
import { EASING_STANDARD, COLUMN_SURFACE } from '@/components/kanban/types';
import { LocationAutocompleteInput } from '@/components/location/LocationAutocompleteInput';
import type { LocationValue } from '@/models/location';
import { formatLocation } from '@/utils/formatLocation';
import {
  CONTRACT_TYPES,
  WORK_ARRANGEMENTS,
  CONTRACT_TYPE_LABELS,
  WORK_ARRANGEMENT_LABELS,
  type ContractType,
  type WorkArrangement,
} from '@/models/jobPosting';

const SALARY_MIN = 0;
const SALARY_MAX = 200_000;
const SALARY_STEP = 1_000;

/** Shared surface treatment for text inputs in the panel. */
const FIELD_CLS = cn(
  'border-border bg-sand w-full rounded-lg border px-3 py-2.5 text-sm text-[#121212]',
  'transition-colors placeholder:text-[#616161] hover:border-[#616161]',
  FOCUS_RING_CLS,
);

interface PostingFilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Section heading: Hedvig sans tracked uppercase label. */
function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-display mb-3 text-xs font-semibold tracking-widest text-[#616161] uppercase">
      {children}
    </h3>
  );
}

/** Selectable pill used for single-select filter groups. */
function FilterChip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'font-display rounded-full border px-3 py-1.5 text-xs tracking-wide transition-colors',
        FOCUS_RING_CLS,
        selected
          ? 'border-transparent bg-[#18181b] text-white'
          : 'border-border bg-sand text-[#616161] hover:border-[#616161] hover:text-[#121212]',
      )}
    >
      {label}
    </button>
  );
}

function formatSalary(value: number): string {
  if (value >= 1_000) return `€${(value / 1_000).toFixed(0)}k`;
  return `€${value}`;
}

export function PostingFilterPanel({ isOpen, onClose }: PostingFilterPanelProps) {
  const searchFilters = useBoardStore(s => s.searchFilters);
  const setSearchFilters = useBoardStore(s => s.setSearchFilters);
  const reduceMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const [salaryRange, setSalaryRange] = useState<readonly [number, number]>([
    searchFilters.salaryMin ?? SALARY_MIN,
    searchFilters.salaryMax ?? SALARY_MAX,
  ]);
  const salaryDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [locationInput, setLocationInput] = useState(searchFilters.location ?? '');
  const locationDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Close on Escape and move focus into the panel when it opens (a11y: escape route + focus management).
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    closeButtonRef.current?.focus();
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleLocationChange = useCallback(
    (value: LocationValue) => {
      const next = formatLocation(value) ?? '';
      setLocationInput(next);
      if (locationDebounceRef.current) clearTimeout(locationDebounceRef.current);
      locationDebounceRef.current = setTimeout(() => {
        setSearchFilters({ ...searchFilters, location: next || undefined });
      }, 400);
    },
    [searchFilters, setSearchFilters],
  );

  const handleSalaryChange = useCallback(
    (value: number | readonly number[]) => {
      if (!Array.isArray(value)) return;
      const [min = SALARY_MIN, max = SALARY_MAX] = value;
      setSalaryRange([min, max]);
      if (salaryDebounceRef.current) clearTimeout(salaryDebounceRef.current);
      salaryDebounceRef.current = setTimeout(() => {
        setSearchFilters({
          ...searchFilters,
          salaryMin: min === SALARY_MIN ? undefined : min,
          salaryMax: max === SALARY_MAX ? undefined : max,
        });
      }, 500);
    },
    [searchFilters, setSearchFilters],
  );

  const handleContractType = useCallback(
    (value: ContractType | undefined) => {
      setSearchFilters({ ...searchFilters, contractType: value });
    },
    [searchFilters, setSearchFilters],
  );

  const handleWorkArrangement = useCallback(
    (value: WorkArrangement | undefined) => {
      setSearchFilters({ ...searchFilters, workArrangement: value });
    },
    [searchFilters, setSearchFilters],
  );

  const handleReset = useCallback(() => {
    setSalaryRange([SALARY_MIN, SALARY_MAX]);
    setLocationInput('');
    setSearchFilters({
      ...searchFilters,
      location: undefined,
      salaryMin: undefined,
      salaryMax: undefined,
      contractType: undefined,
      workArrangement: undefined,
    });
  }, [searchFilters, setSearchFilters]);

  const isSalaryDefault = salaryRange[0] === SALARY_MIN && salaryRange[1] === SALARY_MAX;
  const salaryLabel = isSalaryDefault
    ? 'Any salary'
    : `${formatSalary(salaryRange[0])} – ${formatSalary(salaryRange[1])}`;

  // Section entrance: staggered ease-out reveal shared with the landing surface.
  const sectionVariants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASING_STANDARD } },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="filter-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-[#121212]/40"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.aside
            key="filter-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={
              reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 32 }
            }
            className="border-border bg-paper fixed top-0 right-0 z-50 flex h-full w-90 flex-col border-l"
            role="dialog"
            aria-modal="true"
            aria-label="Filter job postings"
          >
            <div className="border-border flex items-center justify-between border-b px-5 py-4">
              <h2 className="font-display text-xs font-semibold tracking-widest text-[#121212] uppercase">
                Filters
              </h2>
              <button
                ref={closeButtonRef}
                onClick={onClose}
                className={cn(
                  'hover:bg-sand rounded-full px-2 py-1 text-sm font-medium text-[#616161] transition-colors hover:text-[#121212]',
                  FOCUS_RING_CLS,
                )}
                aria-label="Close filter panel"
              >
                Close
              </button>
            </div>

            <motion.div
              className="flex-1 overflow-y-auto px-5 py-6"
              initial={reduceMotion ? false : 'hidden'}
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } }}
            >
              <div className="flex flex-col gap-7">
                {/* Location */}
                <motion.section variants={sectionVariants}>
                  <SectionHeading>Location</SectionHeading>
                  <LocationAutocompleteInput
                    value={locationInput}
                    onChange={handleLocationChange}
                    placeholder="e.g. Berlin, Remote…"
                    inputClassName={FIELD_CLS}
                  />
                </motion.section>

                {/* Salary range */}
                <motion.section variants={sectionVariants}>
                  <SectionHeading>Salary Range (EUR)</SectionHeading>
                  <p
                    className={cn(
                      'mb-4 text-sm tabular-nums',
                      isSalaryDefault ? 'text-[#616161]' : 'font-medium text-[#121212]',
                    )}
                  >
                    {salaryLabel}
                  </p>
                  <Slider
                    value={salaryRange}
                    onValueChange={handleSalaryChange}
                    min={SALARY_MIN}
                    max={SALARY_MAX}
                    step={SALARY_STEP}
                    aria-label="Salary range"
                  />
                  <div className="mt-2 flex justify-between text-xs text-[#616161] tabular-nums">
                    <span>€0</span>
                    <span>€200k</span>
                  </div>
                </motion.section>

                {/* Contract type */}
                <motion.section variants={sectionVariants}>
                  <SectionHeading>Contract Type</SectionHeading>
                  <div className="flex flex-wrap gap-2">
                    <FilterChip
                      label="Any"
                      selected={!searchFilters.contractType}
                      onClick={() => handleContractType(undefined)}
                    />
                    {CONTRACT_TYPES.map(type => (
                      <FilterChip
                        key={type}
                        label={CONTRACT_TYPE_LABELS[type]}
                        selected={searchFilters.contractType === type}
                        onClick={() => handleContractType(type)}
                      />
                    ))}
                  </div>
                </motion.section>

                {/* Work arrangement */}
                <motion.section variants={sectionVariants}>
                  <SectionHeading>Work Arrangement</SectionHeading>
                  <div className="flex flex-wrap gap-2">
                    <FilterChip
                      label="Any"
                      selected={!searchFilters.workArrangement}
                      onClick={() => handleWorkArrangement(undefined)}
                    />
                    {WORK_ARRANGEMENTS.map(type => (
                      <FilterChip
                        key={type}
                        label={WORK_ARRANGEMENT_LABELS[type]}
                        selected={searchFilters.workArrangement === type}
                        onClick={() => handleWorkArrangement(type)}
                      />
                    ))}
                  </div>
                </motion.section>
              </div>
            </motion.div>

            <div className="border-border border-t px-5 py-4">
              <button
                type="button"
                onClick={handleReset}
                className={cn(
                  'font-display border-border w-full rounded-full border py-2.5 text-xs font-semibold tracking-widest text-[#616161] uppercase transition-colors hover:border-[#616161] hover:text-[#121212]',
                  FOCUS_RING_CLS,
                )}
                style={{ backgroundColor: COLUMN_SURFACE }}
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
