/**
 * Interview invitations summary card rendered on the applicant profile page.
 * Owns the presentation boundary for the InterviewInvitations feature: it loads
 * the applicant's company-sent invitations via the co-located
 * useInterviewInvitations hook, partitions them into upcoming and past buckets,
 * and composes the list sections alongside the interview calendar. Integrated
 * from applicant-profile.tsx as a standalone card in the profile layout.
 */

import { useMemo, useState } from 'react';
import type { InterviewInvitation } from '@/models/application';
import { useInterviewInvitations } from './hooks/useInterviewInvitations';
import { InterviewCalendar } from './InterviewCalendar';
import { InterviewInvitationSection } from './InterviewInvitationSection';
import { getDateKey, getInvitationTime, isUpcomingInvitation } from './utils';

export function InterviewInvitationsCard() {
  const { data: invitations = [], isLoading, isError } = useInterviewInvitations();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [now] = useState(Date.now);
  const selectedDateKey = selectedDate ? getDateKey(selectedDate) : null;
  const description = isError ? 'Unable to load interviews.' : 'Manage your upcoming interviews.';

  // Partition invitations into upcoming/past and sort each in ascending/descending order.
  const { upcomingInvitations, pastInvitations } = useMemo(() => {
    const upcoming: InterviewInvitation[] = [];
    const past: InterviewInvitation[] = [];

    for (const invitation of invitations) {
      if (isUpcomingInvitation(invitation, now)) {
        upcoming.push(invitation);
      } else {
        past.push(invitation);
      }
    }

    return {
      upcomingInvitations: upcoming.sort((a, b) => getInvitationTime(a) - getInvitationTime(b)),
      pastInvitations: past.sort((a, b) => getInvitationTime(b) - getInvitationTime(a)),
    };
  }, [invitations, now]);

  return (
    <div className="bg-card border-border rounded-lg border p-6">
      <div className="mb-4">
        <h3 className="font-display text-ink text-base font-semibold">Interviews</h3>
        <p className="text-smoke mt-1 text-sm">{description}</p>
      </div>

      {isLoading ? (
        <div className="grid min-h-0 gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="max-h-[28rem] space-y-3 overflow-y-auto pr-1">
            <div className="bg-sand h-32 animate-pulse rounded-lg" />
            <div className="bg-sand h-24 animate-pulse rounded-lg" />
          </div>
          <div className="bg-sand h-96 animate-pulse rounded-lg" />
        </div>
      ) : (
        <div className="grid min-h-0 gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="max-h-[28rem] space-y-5 overflow-y-auto pr-1">
            <InterviewInvitationSection
              title="Upcoming"
              invitations={upcomingInvitations}
              emptyMessage="No upcoming interviews."
              selectedDateKey={selectedDateKey}
            />
            <InterviewInvitationSection
              title="Past"
              invitations={pastInvitations}
              isPast
              selectedDateKey={selectedDateKey}
            />
          </div>
          <InterviewCalendar
            invitations={invitations}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            now={now}
          />
        </div>
      )}
    </div>
  );
}
