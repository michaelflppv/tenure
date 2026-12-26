/**
 * Grouped list section for interview invitations (Upcoming / Past) used by
 * InterviewInvitationsCard. Owns the section header, count badge, and empty
 * state; delegates each row to InterviewInvitationItem. Part of the
 * InterviewInvitations feature on the applicant profile.
 */

import type { InterviewInvitation } from '@/models/application';
import { getInvitationDateKey } from './utils';
import { InterviewInvitationItem } from './InterviewInvitationItem';

interface InterviewInvitationSectionProps {
  title: string;
  invitations: InterviewInvitation[];
  emptyMessage?: string;
  isPast?: boolean;
  selectedDateKey: string | null;
}

export function InterviewInvitationSection({
  title,
  invitations,
  emptyMessage,
  isPast,
  selectedDateKey,
}: InterviewInvitationSectionProps) {
  if (invitations.length === 0) {
    if (!emptyMessage) return null;

    return (
      <section>
        <div className="mb-2 flex items-center justify-between gap-3">
          <h4 className="font-display text-smoke text-xs font-semibold tracking-widest uppercase">
            {title}
          </h4>
        </div>
        <div className="border-border bg-sand text-smoke rounded-lg border border-dashed p-4 text-sm">
          {emptyMessage}
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h4 className="font-display text-smoke text-xs font-semibold tracking-widest uppercase">
          {title}
        </h4>
        <span className="font-display bg-sand text-smoke rounded-full px-2.5 py-1 text-xs font-medium">
          {invitations.length}
        </span>
      </div>
      <div className="space-y-3">
        {invitations.map(invitation => (
          <InterviewInvitationItem
            key={`${invitation.application.id}-${invitation.appointment.id}`}
            invitation={invitation}
            isPast={Boolean(isPast)}
            isHighlighted={getInvitationDateKey(invitation) === selectedDateKey}
          />
        ))}
      </div>
    </section>
  );
}
