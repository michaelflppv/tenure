/** @fileoverview Personal-information grid for an applicant in the company review view. */

import { cn } from '@/lib/utils';
import { SECTION_LABEL_CLS } from '@/components/kanban/types';
import { formatLocation } from '@/utils/formatLocation';
import type { ApplicantInfo } from '@/models/companyApplications';

/**
 * Renders the applicant's personal details alongside the posting they applied to.
 *
 * @param applicant    - The applicant's contact and location information.
 * @param postingTitle - Title of the posting the applicant submitted to.
 */
export function PersonalInfoSection({
  applicant,
  postingTitle,
}: {
  applicant: ApplicantInfo;
  postingTitle: string;
}) {
  return (
    <div className="border-border bg-paper rounded-lg border p-6">
      <h3 className={cn(SECTION_LABEL_CLS, 'mb-5')}>Personal Information</h3>
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-3 gap-6">
          <div>
            <p className="font-display text-smoke mb-1 text-xs">First name</p>
            <p className="text-ink text-sm">{applicant.firstName || '—'}</p>
          </div>
          <div>
            <p className="font-display text-smoke mb-1 text-xs">Last name</p>
            <p className="text-ink text-sm">{applicant.lastName || '—'}</p>
          </div>
          <div>
            <p className="font-display text-smoke mb-1 text-xs">Email</p>
            <p className="text-ink text-sm break-all">{applicant.email || '—'}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-6">
          <div>
            <p className="font-display text-smoke mb-1 text-xs">Location</p>
            <p className="text-ink text-sm">{formatLocation(applicant.location) || '—'}</p>
          </div>
          <div>
            <p className="font-display text-smoke mb-1 text-xs">Submitted to</p>
            <p className="text-ink text-sm">{postingTitle}</p>
          </div>
          <div>
            <p className="font-display text-smoke mb-1 text-xs">Phone</p>
            <p className="text-ink text-sm">{applicant.phoneNumber || '—'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
