/**
 * @fileoverview Company Postings section — job posting list and promotion entry point.
 */

import { useMemo, useState } from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { useCompanyJobPostings } from '../hooks/useJobPosting';
import JobPostingCard from '@/components/company/JobPostingCard';
import PromoteJobModal from '../components/PromoteJobModal';
import { isCompanyProfile } from '../models/auth';
import { JobPostingStatus, type JobPosting } from '../models/jobPosting';
import {
  PostingsFilterPanel,
  type PostingsFilters,
} from '@/components/company/PostingsFilterPanel';
import { formatLocation } from '@/utils/formatLocation';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';

export default function CompanyPostingsPage() {
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();
  const profile = user && isCompanyProfile(user.profile) ? user.profile : undefined;

  const { data, isLoading, isError } = useCompanyJobPostings(user?.userId ?? '');

  const [promotingPosting, setPromotingPosting] = useState<JobPosting | null>(null);
  const [filters, setFilters] = useState<PostingsFilters>({ sortBy: 'date-desc' });
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);

  const visiblePostings = useMemo(() => {
    const manageable = (data ?? []).filter(p => p.status !== JobPostingStatus.Closed);

    const filtered = manageable.filter(p => {
      if (filters.status && p.status !== filters.status) return false;
      if (filters.contractType && p.contractType !== filters.contractType) return false;
      if (filters.workArrangement && p.workArrangement !== filters.workArrangement) return false;
      if (filters.jobField && p.jobField !== filters.jobField) return false;
      if (filters.seniorityLevel && p.seniorityLevel !== filters.seniorityLevel) return false;
      if (filters.location) {
        const location = formatLocation(p.location)?.toLowerCase();
        if (!location || !location.includes(filters.location.toLowerCase())) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      const diff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return filters.sortBy === 'date-asc' ? -diff : diff;
    });
  }, [data, filters]);

  const nonClosedCount = (data ?? []).filter(p => p.status !== JobPostingStatus.Closed).length;

  if (!user || !profile) {
    return <p className="text-smoke text-sm">Loading…</p>;
  }

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.06 } },
  };
  const item: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <>
      {promotingPosting && (
        <PromoteJobModal posting={promotingPosting} onClose={() => setPromotingPosting(null)} />
      )}

      <PostingsFilterPanel
        isOpen={filterPanelOpen}
        onClose={() => setFilterPanelOpen(false)}
        filters={filters}
        onChange={setFilters}
      />

      {isLoading && <p className="text-smoke text-sm">Loading job postings…</p>}
      {isError && <p className="text-sm text-red-700">Failed to load job postings.</p>}

      {!isLoading && !isError && nonClosedCount > 0 && (
        <div className="mb-3 flex items-center justify-end">
          <button
            onClick={() => setFilterPanelOpen(true)}
            className={cn(
              'font-display border-border text-smoke hover:bg-sand hover:text-ink relative flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs transition-colors',
              FOCUS_RING_CLS,
            )}
            aria-label="Filter postings"
          >
            <span>Filter</span>
          </button>
        </div>
      )}

      {!isLoading && !isError && nonClosedCount === 0 && (
        <p className="text-smoke text-sm">No job postings yet.</p>
      )}

      {!isLoading && !isError && nonClosedCount > 0 && visiblePostings.length === 0 && (
        <p className="text-smoke text-sm">
          No postings match the current filters.{' '}
          <button
            type="button"
            onClick={() => setFilters({ sortBy: 'date-desc' })}
            className={cn(
              'text-smoke hover:text-ink underline underline-offset-2 transition-colors',
              FOCUS_RING_CLS,
            )}
          >
            Reset filters
          </button>
        </p>
      )}

      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-3"
      >
        {visiblePostings.map((posting, index) => (
          <motion.div key={posting.id} variants={item}>
            <JobPostingCard
              posting={posting}
              defaultExpanded={index === 0}
              companyId={user.userId}
              onPromote={() => setPromotingPosting(posting)}
            />
          </motion.div>
        ))}
      </motion.div>
    </>
  );
}
