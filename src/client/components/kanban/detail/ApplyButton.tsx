/** @fileoverview Apply action with inline confirmation for the applicant detail panel. */

import { useState } from 'react';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { Spinner } from '@/components/ui/spinner';
import { formatDate } from '@/utils/formatDate';
import { useAuth } from '@/hooks/useAuth';
import { isApplicantProfile } from '@/models/auth';
import { useSubmitApplicationMutation } from '@/components/kanban/hooks/useSubmitApplicationMutation';

export function ApplyButton({
  applicationId,
  submittedAt,
}: {
  applicationId: string;
  submittedAt?: string;
}) {
  const { user } = useAuth();
  const profile = user && isApplicantProfile(user.profile) ? user.profile : undefined;
  const submitMutation = useSubmitApplicationMutation(applicationId);
  const [confirming, setConfirming] = useState(false);

  if (submittedAt) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-medium text-green-700">
        Applied {formatDate(submittedAt)}
      </div>
    );
  }

  if (confirming) {
    const applicantName =
      profile?.firstName && profile?.lastName
        ? `${profile.firstName} ${profile.lastName}`
        : (profile?.firstName ?? null);

    return (
      <div className="border-border flex items-center gap-2 rounded-lg border bg-white px-3 py-2">
        <div className="min-w-0 flex-1 text-xs text-[#616161]">
          {applicantName && <span className="font-medium text-[#121212]">{applicantName} · </span>}
          Your profile and documents will be shared with the company.
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            onClick={() => setConfirming(false)}
            disabled={submitMutation.isPending}
            className={cn(
              'hover:bg-sand text-smoke rounded-full px-3 py-1.5 text-sm transition-colors disabled:opacity-60',
              FOCUS_RING_CLS,
            )}
          >
            Cancel
          </button>
          <button
            onClick={() => {
              setConfirming(false);
              submitMutation.mutate();
            }}
            disabled={submitMutation.isPending}
            className={cn(
              'bg-charcoal flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[#27272a] disabled:opacity-60',
              FOCUS_RING_CLS,
            )}
          >
            {submitMutation.isPending && (
              <Spinner size={14} className="border-white/40 border-t-white" />
            )}
            Confirm
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className={cn(
        'bg-charcoal rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#27272a]',
        FOCUS_RING_CLS,
      )}
    >
      Apply
    </button>
  );
}
