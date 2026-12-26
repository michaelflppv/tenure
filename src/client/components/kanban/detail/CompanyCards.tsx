/** @fileoverview Position, meta, summary, and news cards for the company side of the detail panels. */

import { useState } from 'react';
import { Link } from 'react-router';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/utils/formatDate';
import { formatLocation } from '@/utils/formatLocation';
import type { LocationValue } from '@/models/location';
import {
  CONTRACT_TYPE_LABELS,
  WORK_ARRANGEMENT_LABELS,
  type ContractType,
  type WorkArrangement,
} from '@/models/jobPosting';
import type { NewsItem } from '@/models/newsItem';
import { formatSalaryLabel } from '@/components/kanban/utils';
import { useFireUpgradePromptOnce } from '@/hooks/useFireUpgradePromptOnce';
import { CardHeading, TextSkeleton } from './primitives';

export const SUMMARY_PREVIEW_CHARS = 220;

export function PositionDescriptionCard({
  jobDescription,
  benefits,
  isLoading,
  isError,
}: {
  jobDescription?: string;
  benefits?: string[];
  isLoading: boolean;
  isError?: boolean;
}) {
  return (
    <div className="bg-card border-border rounded-lg border p-6">
      <CardHeading>Position Description</CardHeading>
      {isLoading ? (
        <TextSkeleton lines={8} />
      ) : isError ? (
        <p className="text-sm text-[#616161]">Could not load job description.</p>
      ) : (
        <>
          {jobDescription ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-[#616161]">
              {jobDescription}
            </p>
          ) : (
            <p className="text-sm text-[#616161]">No description provided.</p>
          )}
          {benefits && benefits.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {benefits.map(b => (
                <span
                  key={b}
                  className="bg-sand rounded-full px-2.5 py-0.5 text-xs font-medium text-[#616161]"
                >
                  {b}
                </span>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function JobMetaCard({
  contractType,
  location,
  workArrangement,
  salaryMin,
  salaryMax,
  currency,
  startDate,
  savedAt,
  isLoading,
}: {
  contractType?: ContractType;
  location?: LocationValue;
  workArrangement?: WorkArrangement;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  startDate?: string;
  savedAt?: string;
  isLoading: boolean;
}) {
  const salaryLabel = formatSalaryLabel(salaryMin, salaryMax, currency);
  const locationLabel = formatLocation(location);

  const fields = [
    {
      label: 'Role type',
      value: contractType ? CONTRACT_TYPE_LABELS[contractType] : undefined,
    },
    { label: 'Location', value: locationLabel },
    {
      label: 'Work arrangement',
      value: workArrangement ? WORK_ARRANGEMENT_LABELS[workArrangement] : undefined,
    },
    {
      label: 'Start date',
      value: startDate ? formatDate(startDate) : undefined,
    },
    { label: 'Salary range', value: salaryLabel ?? undefined },
    ...(savedAt ? [{ label: 'Saved', value: formatDate(savedAt) }] : []),
  ].filter(f => f.value !== undefined);

  return (
    <div className="bg-card border-border rounded-lg border p-5">
      {isLoading ? (
        <TextSkeleton lines={4} />
      ) : (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
          {fields.map(({ label, value }) => (
            <div key={label}>
              <dt className="mb-0.5 text-xs font-medium tracking-wide text-[#616161] uppercase">
                {label}
              </dt>
              <dd className="text-sm font-medium text-[#121212]">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

/**
 * Collapsible AI-generated company summary card.
 *
 * @param data - Summary payload from either the application or company news endpoint.
 * @param isLoading - Whether the summary is still loading.
 * @param showFooter - When true, renders the "Generated from ingested news articles" note.
 *   Use for ApplicationDetailPanel where the summary is tied to an existing application.
 * @param isLocked - When true, renders a Premium-locked placeholder instead of the summary
 *   and fires the shared upgrade dialog once per mount (unless already dismissed).
 */
export function CompanySummaryCard({
  data,
  isLoading,
  showFooter = false,
  isLocked = false,
}: {
  data: { summary?: string | null } | undefined;
  isLoading: boolean;
  showFooter?: boolean;
  isLocked?: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  useFireUpgradePromptOnce(isLocked, 'aiSummary');

  const summary = data?.summary ?? '';
  const needsTruncation = summary.length > SUMMARY_PREVIEW_CHARS;

  function previewText(): string {
    const slice = summary.slice(0, SUMMARY_PREVIEW_CHARS);
    const lastSpace = slice.lastIndexOf(' ');
    return (lastSpace > 0 ? slice.slice(0, lastSpace) : slice) + '…';
  }

  if (isLocked) {
    return (
      <div className="bg-card border-border rounded-lg border border-dashed p-5">
        <div className="mb-3 flex items-center gap-2">
          <h3 className="font-display text-sm font-semibold text-[#121212]">Company Summary</h3>
          <span className="font-display bg-data/10 text-data rounded-full px-2 py-0.5 text-xs font-medium tracking-wide uppercase">
            AI Generated
          </span>
        </div>
        <p className="text-sm leading-relaxed text-[#616161]">
          AI-generated company summaries are a Premium feature.{' '}
          <Link to="/applicant/subscription" className="font-medium text-[#18181b] hover:underline">
            Upgrade to Pro
          </Link>{' '}
          to unlock them.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card border-border rounded-lg border p-5">
      <div className="mb-3 flex items-center gap-2">
        <h3 className="font-display text-sm font-semibold text-[#121212]">Company Summary</h3>
        <span className="font-display bg-data/10 text-data rounded-full px-2 py-0.5 text-xs font-medium tracking-wide uppercase">
          AI Generated
        </span>
      </div>
      {isLoading ? (
        <TextSkeleton lines={4} />
      ) : data?.summary ? (
        <>
          <p className="text-sm leading-relaxed text-[#616161]">
            {isExpanded || !needsTruncation ? summary : previewText()}
            {needsTruncation && !isExpanded && (
              <button
                onClick={() => setIsExpanded(true)}
                className="ml-1 font-medium text-[#18181b] hover:underline focus:outline-none focus-visible:underline"
              >
                Read more
              </button>
            )}
          </p>
          {needsTruncation && isExpanded && (
            <button
              onClick={() => setIsExpanded(false)}
              className="mt-2 block text-sm font-medium text-[#18181b] hover:underline focus:outline-none focus-visible:underline"
            >
              Read less
            </button>
          )}
          {showFooter && (
            <p className="mt-3 text-xs leading-relaxed text-[#616161] italic">
              Generated from ingested news articles. Updated each time new articles are added to
              this application.
            </p>
          )}
        </>
      ) : (
        <p className="text-xs text-[#616161]">No AI summary available yet.</p>
      )}
    </div>
  );
}

const NEWS_ROW_SIZE = 6;

/** A single editorial news row: date + source eyebrow, headline, and an external-link arrow. */
function CompanyNewsRow({ item }: { item: NewsItem }) {
  return (
    <a
      href={item.externalURL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${item.headline} — ${item.sourceName} (opens in new tab)`}
      className={cn(
        'group border-border flex flex-col gap-1 border-b py-3.5 last:border-b-0',
        FOCUS_RING_CLS,
      )}
    >
      <div className="flex items-center gap-2 text-xs">
        <time className="text-[#616161] tabular-nums">
          {formatDate(item.publishedAt ?? item.fetchedAt)}
        </time>
        {item.sourceName && (
          <>
            <span className="text-[#616161]" aria-hidden="true">
              ·
            </span>
            <span className="font-display tracking-widest text-[#616161] uppercase">
              {item.sourceName}
            </span>
          </>
        )}
      </div>
      <p className="line-clamp-2 text-sm leading-snug font-medium text-[#121212] transition-colors group-hover:text-[#18181b]">
        {item.headline}
      </p>
    </a>
  );
}

/**
 * Editorial company-news list with expand/collapse. Renders each item as a
 * hairline-separated row showing date, source, headline, and an external-link arrow.
 *
 * @param news - Array of news items to display, or undefined while loading.
 * @param isLoading - Whether the news list is still loading.
 * @param isError - Whether the news fetch failed; renders an error message when true.
 * @param isLimited - Whether the list has been capped to the Free-tier limit server-side.
 * @param totalCount - Total number of articles available, used by the limited-footer copy.
 */
export function CompanyNewsGrid({
  news,
  isLoading,
  isError = false,
  isLimited = false,
  totalCount,
}: {
  news: NewsItem[] | undefined;
  isLoading: boolean;
  isError?: boolean;
  isLimited?: boolean;
  totalCount?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const showLimitedFooter = isLimited;

  if (isError) return <p className="text-sm text-[#616161]">Could not load news.</p>;

  if (isLoading) {
    return (
      <div className="flex flex-col">
        {Array.from({ length: NEWS_ROW_SIZE }).map((_, i) => (
          <div
            key={i}
            className="border-border flex flex-col gap-1.5 border-b py-3.5 last:border-b-0"
          >
            <Skeleton className="h-2.5 w-28" />
            <Skeleton className="h-3.5 w-3/4" />
          </div>
        ))}
      </div>
    );
  }

  if (!news || news.length === 0) {
    return <p className="text-sm text-[#616161]">No recent news available.</p>;
  }

  const visible = expanded ? news : news.slice(0, NEWS_ROW_SIZE);
  const hasMore = news.length > NEWS_ROW_SIZE;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col">
        {visible.map((item, i) => (
          <CompanyNewsRow key={item.id ?? `${item.externalURL}-${i}`} item={item} />
        ))}
      </div>
      {hasMore && (
        <button
          onClick={() => setExpanded(e => !e)}
          className={cn(
            'font-display self-start rounded-full text-xs tracking-widest text-[#616161] uppercase transition-colors hover:text-[#121212]',
            FOCUS_RING_CLS,
          )}
        >
          {expanded ? 'Show less' : `Show ${news.length - NEWS_ROW_SIZE} more`}
        </button>
      )}
      {showLimitedFooter && (
        <p className="border-border border-t pt-3 text-xs text-[#616161]">
          Showing latest {news.length} of {totalCount ?? news.length} articles.{' '}
          <Link to="/applicant/subscription" className="font-medium text-[#18181b] hover:underline">
            Upgrade to Pro
          </Link>{' '}
          for full news history.
        </p>
      )}
    </div>
  );
}
