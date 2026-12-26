import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { AnimatePresence } from 'framer-motion';
import { MoreHorizontal } from 'lucide-react';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { PRIMARY_BTN_CLS, SECONDARY_BTN_CLS } from '@/components/company/types';
import { Skeleton } from '@/components/ui/skeleton';
import type { JobPosting } from '@/models/jobPosting';
import { JobPostingStatus } from '@/models/jobPosting';
import { useIncomingApplications } from '@/components/company-applications/hooks/useIncomingApplications';
import IncomingApplicationRow from '@/components/company-applications/IncomingApplicationRow';
import ApplicantFullScreenView from '@/components/company-applications/ApplicantFullScreenView';
import { useUpdateJobPostingStatus, useDeleteJobPosting } from '@/hooks/useJobPosting';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { ConfirmDeleteDialog } from '@/components/kanban/ConfirmDeleteDialog';
import {
  IncomingApplicationFilterPanel,
  type IncomingAppFilters,
} from '@/components/company-applications/IncomingApplicationFilterPanel';
import { formatLocation } from '@/utils/formatLocation';
import { formatDate } from '@/utils/formatDate';

/** localStorage key gating the "don't ask again" skip for posting deletion confirmation. */
const DELETE_CONFIRM_STORAGE_KEY = 'tenure:confirm-delete-posting';

interface JobPostingCardProps {
  posting: JobPosting;
  defaultExpanded?: boolean;
  companyId: string;
  onPromote?: (jobPostingId: string) => void;
}

const statusStyles: Record<JobPostingStatus, string> = {
  Active: 'bg-data/10 text-data',
  Draft: 'bg-sand text-smoke',
  Closed: 'bg-red-100 text-red-700',
  Archived: 'bg-sand text-smoke',
};

/** Number of incoming applications shown before the "View all" toggle appears. */
const INITIAL_VISIBLE_APPS = 4;

function getBadge(posting: JobPosting) {
  return {
    label: posting.status,
    style: statusStyles[posting.status],
  };
}

function getSourceLine(posting: JobPosting) {
  const publishedDate = formatDate(posting.createdAt, { year: false });
  const location = formatLocation(posting.location) ?? 'Unknown location';
  const source = posting.importSource ? `Imported from ${posting.importSource}` : 'Created manually';

  return `${location} · ${source} · Created ${publishedDate}`;
}

export default function JobPostingCard({
  posting,
  defaultExpanded = false,
  onPromote,
  companyId,
}: JobPostingCardProps) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [descExpanded, setDescExpanded] = useState(false);
  const [showAllApps, setShowAllApps] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const { mutate: updateStatus, isPending: statusPending } = useUpdateJobPostingStatus(companyId);
  const { mutate: deletePosting, isPending: deletePending } = useDeleteJobPosting(companyId);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [filters, setFilters] = useState<IncomingAppFilters>({ sortBy: 'date-desc' });
  const { data: incomingApps, isLoading: appsLoading } = useIncomingApplications(
    posting.id,
    expanded,
  );

  const displayedApps = useMemo(() => {
    let result = incomingApps;
    if (filters.stage) {
      result = result.filter(a => a.companyStage === filters.stage);
    }
    return [...result].sort((a, b) => {
      switch (filters.sortBy) {
        case 'date-asc':
          return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
        case 'name-asc':
          return `${a.applicant.firstName} ${a.applicant.lastName}`.localeCompare(
            `${b.applicant.firstName} ${b.applicant.lastName}`,
          );
        case 'name-desc':
          return `${b.applicant.firstName} ${b.applicant.lastName}`.localeCompare(
            `${a.applicant.firstName} ${a.applicant.lastName}`,
          );
        default:
          return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
      }
    });
  }, [incomingApps, filters]);

  const activeFilterCount = [filters.stage].filter(Boolean).length;

  const isPromoted = !!posting.promotedUntil && new Date(posting.promotedUntil) > new Date();

  const badge = getBadge(posting);
  const sourceLine = getSourceLine(posting);

  return (
    <div className="border-border bg-paper w-full overflow-hidden rounded-lg border">
      {/* Header */}
      <div className="flex items-start justify-between px-6 py-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-2">
            <span
              className={`font-display inline-block rounded-full px-2 py-0.5 text-xs font-medium ${badge.style}`}
            >
              {badge.label}
            </span>
            <h3 className="font-display text-ink text-base font-semibold">{posting.title}</h3>
          </div>
          <p className="text-smoke line-clamp-1 text-sm">{posting.description}</p>
          <p className="text-smoke text-xs">{sourceLine}</p>
        </div>

        <button
          onClick={() => setExpanded(prev => !prev)}
          className={cn('ml-4 shrink-0 rounded-full', SECONDARY_BTN_CLS)}
        >
          {expanded ? 'Collapse' : 'Expand'}
        </button>
      </div>

      {/* Full-screen applicant view — rendered outside the card grid to avoid stacking context issues */}
      <IncomingApplicationFilterPanel
        isOpen={filterPanelOpen}
        onClose={() => setFilterPanelOpen(false)}
        filters={filters}
        onChange={setFilters}
      />

      <AnimatePresence>
        {selectedIndex !== null && (
          <ApplicantFullScreenView
            applications={displayedApps}
            initialIndex={selectedIndex}
            postingTitle={posting.title}
            postingId={posting.id}
            onClose={() => setSelectedIndex(null)}
          />
        )}
      </AnimatePresence>

      <ConfirmDeleteDialog
        isOpen={deleteConfirmOpen}
        localStorageKey={DELETE_CONFIRM_STORAGE_KEY}
        title="Delete this posting?"
        description="This removes the posting from your listings. Applicants can no longer see or apply to it."
        onCancel={() => setDeleteConfirmOpen(false)}
        onConfirm={() => {
          setDeleteConfirmOpen(false);
          deletePosting(posting.id);
        }}
      />

      {/* Expanded content */}
      {expanded && (
        <div className="divide-border border-border grid grid-cols-2 divide-x border-t">
          {/* Left: Job description */}
          <div className="p-6">
            <h4 className="font-display text-ink mb-2 text-sm font-semibold">Job description</h4>
            <p
              className={cn(
                'text-smoke text-sm leading-relaxed whitespace-pre-wrap',
                descExpanded ? 'mb-2' : 'mb-2 line-clamp-6',
              )}
            >
              {posting.description}
            </p>
            {posting.description.length > 260 && (
              <button
                type="button"
                onClick={() => setDescExpanded(prev => !prev)}
                aria-expanded={descExpanded}
                className={cn(
                  'font-display text-charcoal mb-3 text-xs font-medium underline underline-offset-2 hover:opacity-70',
                  FOCUS_RING_CLS,
                )}
              >
                {descExpanded ? 'Read less' : 'Read more'}
              </button>
            )}

            <div className="mb-4 flex flex-wrap gap-2">
              <span className="border-border text-smoke rounded-full border px-2 py-0.5 text-xs">
                {posting.contractType}
              </span>
              <span className="border-border text-smoke rounded-full border px-2 py-0.5 text-xs">
                {posting.workArrangement}
              </span>
              {posting.salaryMin && (
                <span className="border-border text-smoke rounded-full border px-2 py-0.5 text-xs">
                  {posting.salaryMin.toLocaleString()}
                  {posting.salaryMax ? ` – ${posting.salaryMax.toLocaleString()}` : '+'}{' '}
                  {posting.currency ?? ''}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={cn(PRIMARY_BTN_CLS, 'bg-charcoal hover:bg-charcoal/90 rounded-full')}
                onClick={() => onPromote?.(posting.id)}
                disabled={isPromoted}
                title={
                  isPromoted
                    ? `Promoted until ${formatDate(posting.promotedUntil)}`
                    : 'Promote this posting'
                }
              >
                {isPromoted ? 'Promoted ✓' : 'Promote'}
              </button>
              <button
                type="button"
                className={cn(SECONDARY_BTN_CLS, 'rounded-full')}
                onClick={() => navigate(`/company/postings/${posting.id}/edit`)}
              >
                Edit posting
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Posting actions"
                  className={cn(
                    'border-border hover:bg-sand text-charcoal flex size-10 cursor-pointer items-center justify-center rounded-full border transition-colors',
                    FOCUS_RING_CLS,
                  )}
                >
                  <MoreHorizontal className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="bottom" align="start" className="font-display w-44">
                  {posting.status === JobPostingStatus.Draft && (
                    <>
                      <DropdownMenuItem
                        disabled={statusPending}
                        onClick={() =>
                          updateStatus({ id: posting.id, status: JobPostingStatus.Active })
                        }
                      >
                        Publish
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        disabled={statusPending}
                        onClick={() =>
                          updateStatus({ id: posting.id, status: JobPostingStatus.Archived })
                        }
                      >
                        Archive
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  {posting.status === JobPostingStatus.Active && (
                    <>
                      <DropdownMenuItem
                        disabled={statusPending}
                        onClick={() =>
                          updateStatus({ id: posting.id, status: JobPostingStatus.Draft })
                        }
                      >
                        Unpublish
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        disabled={statusPending}
                        onClick={() =>
                          updateStatus({ id: posting.id, status: JobPostingStatus.Archived })
                        }
                      >
                        Archive
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  {posting.status === JobPostingStatus.Archived && (
                    <>
                      <DropdownMenuItem
                        disabled={statusPending}
                        onClick={() =>
                          updateStatus({ id: posting.id, status: JobPostingStatus.Draft })
                        }
                      >
                        Restore
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem
                    variant="destructive"
                    disabled={deletePending}
                    onClick={() => {
                      if (localStorage.getItem(DELETE_CONFIRM_STORAGE_KEY) === 'true') {
                        deletePosting(posting.id);
                      } else {
                        setDeleteConfirmOpen(true);
                      }
                    }}
                  >
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Right: Incoming applications */}
          <div className="p-6">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-display text-ink text-sm font-semibold">
                Incoming applications{' '}
                <span className="text-smoke font-normal">
                  {appsLoading
                    ? '…'
                    : activeFilterCount > 0
                      ? `${displayedApps.length} of ${incomingApps.length} received`
                      : `${incomingApps.length} received`}
                </span>
              </h4>
              <button
                onClick={() => setFilterPanelOpen(true)}
                className={cn(
                  'font-display border-border text-smoke hover:bg-sand hover:text-ink relative flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs transition-colors',
                  FOCUS_RING_CLS,
                )}
                aria-label="Filter applications"
              >
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span className="bg-charcoal inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
            {appsLoading && (
              <div className="flex flex-col gap-2">
                {[1, 2].map(i => (
                  <Skeleton key={i} className="h-16 rounded-lg" />
                ))}
              </div>
            )}
            {!appsLoading && incomingApps.length === 0 && (
              <p className="text-smoke text-sm">No applications yet.</p>
            )}
            {!appsLoading && incomingApps.length > 0 && displayedApps.length === 0 && (
              <p className="text-smoke text-sm">No applications match the current filter.</p>
            )}
            {!appsLoading && displayedApps.length > 0 && (
              <div className="flex flex-col gap-2">
                {(showAllApps ? displayedApps : displayedApps.slice(0, INITIAL_VISIBLE_APPS)).map(
                  (item, i) => (
                    <IncomingApplicationRow
                      key={item.applicationId}
                      item={item}
                      onClick={() => setSelectedIndex(i)}
                    />
                  ),
                )}
                {displayedApps.length > INITIAL_VISIBLE_APPS && (
                  <button
                    type="button"
                    onClick={() => setShowAllApps(prev => !prev)}
                    aria-expanded={showAllApps}
                    className={cn(
                      'font-display text-charcoal mt-1 self-start text-xs font-medium underline underline-offset-2 hover:opacity-70',
                      FOCUS_RING_CLS,
                    )}
                  >
                    {showAllApps ? 'Show fewer' : `View all ${displayedApps.length} applications`}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
