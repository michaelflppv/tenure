/**
 * @fileoverview Row component representing a single incoming application in a
 * job posting's applicant list.
 */

import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { formatLocation } from '@/utils/formatLocation';
import type { IncomingApplicationItem } from '@/models/companyApplications';

interface IncomingApplicationRowProps {
  item: IncomingApplicationItem;
  onClick: () => void;
}

/** Returns "X days ago" or "today" relative to a submission ISO string. */
function daysAgo(submittedAt: string): string {
  const diff = Date.now() - new Date(submittedAt).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'today';
  if (days === 1) return '1 day ago';
  return `${days} days ago`;
}

/** Returns two-letter initials from first and last name. */
function initials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export default function IncomingApplicationRow({ item, onClick }: IncomingApplicationRowProps) {
  const { applicant, documents, submittedAt } = item;
  const fullName = `${applicant.firstName} ${applicant.lastName}`.trim();
  const locationLabel = formatLocation(applicant.location);

  return (
    <button
      onClick={onClick}
      className={cn(
        'border-border bg-paper hover:bg-sand w-full rounded-lg border px-4 py-3 text-left transition-colors',
        FOCUS_RING_CLS,
      )}
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        {applicant.profilePictureURL ? (
          <img
            src={applicant.profilePictureURL}
            alt={fullName}
            className="h-9 w-9 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="font-display bg-sand text-ink flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
            {initials(applicant.firstName, applicant.lastName)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          {/* Name row */}
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-ink truncate text-sm font-medium">{fullName}</span>
            <span className="font-display bg-sand text-ink shrink-0 rounded-full px-2 py-0.5 text-xs">
              Applied {daysAgo(submittedAt)}
            </span>
          </div>

          {/* Location */}
          {locationLabel && <p className="text-smoke mt-0.5 text-xs">{locationLabel}</p>}

          {/* Document chips */}
          {documents.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {documents.map(doc => (
                <span
                  key={doc.id}
                  className="font-display bg-sand text-smoke rounded-full px-1.5 py-0.5 text-xs"
                >
                  {doc.documentType}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
