/**
 * Month calendar for the InterviewInvitations feature. Highlights the applicant's
 * upcoming and past interview dates and lets the user select a day to filter the
 * accompanying invitation list. Wraps the shared shadcn Calendar primitive with
 * design-system styling; owned by InterviewInvitationsCard on the profile page.
 */

import { useMemo } from 'react';
import { Calendar, CalendarDayButton } from '@/components/ui/calendar';
import type { InterviewInvitation } from '@/models/application';
import { formatDate } from '@/utils/formatDate';
import { getDateKey, getInvitationDateKey, getValidStartDate } from './utils';

interface InterviewCalendarProps {
  invitations: InterviewInvitation[];
  selectedDate: Date | null;
  onSelectDate: (date: Date | null) => void;
  now: number;
}

export function InterviewCalendar({
  invitations,
  selectedDate,
  onSelectDate,
  now,
}: InterviewCalendarProps) {
  const interviewDates = useMemo(
    () => invitations.map(getValidStartDate).filter((date): date is Date => date !== null),
    [invitations],
  );
  // Split interview dates into upcoming vs. past buckets.
  const { upcomingDates, pastDates } = useMemo(
    () =>
      interviewDates.reduce(
        (groups, date) => {
          if (date.getTime() >= now) {
            groups.upcomingDates.push(date);
          } else {
            groups.pastDates.push(date);
          }

          return groups;
        },
        { upcomingDates: [] as Date[], pastDates: [] as Date[] },
      ),
    [interviewDates, now],
  );
  const selectedDateKey = selectedDate ? getDateKey(selectedDate) : null;
  const selectedInterviewCount = useMemo(
    () =>
      invitations.filter(invitation => getInvitationDateKey(invitation) === selectedDateKey).length,
    [invitations, selectedDateKey],
  );

  /** Handles the calendar's own day-click selection, toggling the day off if it's already selected. */
  function handleSelectDate(date: Date | undefined) {
    if (!date || getDateKey(date) === selectedDateKey) {
      onSelectDate(null);
      return;
    }
    onSelectDate(date);
  }

  return (
    <div className="bg-card border-border rounded-lg border p-3">
      <div className="mb-2 flex items-center justify-between gap-3 px-1">
        <p className="font-display text-ink text-sm font-semibold">Interview Calendar</p>
        <span className="font-display bg-sand text-smoke rounded-full px-2.5 py-1 text-xs font-medium">
          {interviewDates.length} scheduled
        </span>
      </div>
      <div className="text-smoke mb-2 flex flex-wrap items-center gap-3 px-1 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="bg-data size-2 rounded-full" />
          Upcoming
        </span>
        <span className="flex items-center gap-1.5">
          <span className="bg-smoke size-2 rounded-full" />
          Past
        </span>
      </div>

      <Calendar
        mode="single"
        weekStartsOn={1}
        selected={selectedDate ?? undefined}
        onSelect={handleSelectDate}
        modifiers={{ upcoming: upcomingDates, past: pastDates }}
        modifiersClassNames={{
          upcoming:
            '[&_button]:border [&_button]:border-data/40 [&_button]:font-semibold [&_button:not([data-selected-single=true])]:bg-data/10 [&_button:not([data-selected-single=true])]:text-data [&_button[data-selected-single=true]]:border-data [&_button[data-selected-single=true]]:bg-data [&_button[data-selected-single=true]]:text-white',
          past: '[&_button]:border [&_button]:border-smoke/30 [&_button]:font-medium [&_button:not([data-selected-single=true])]:bg-sand [&_button:not([data-selected-single=true])]:text-smoke [&_button[data-selected-single=true]]:border-data [&_button[data-selected-single=true]]:bg-data [&_button[data-selected-single=true]]:text-white',
        }}
        components={{
          DayButton: props => {
            const isSelected =
              selectedDate !== null && getDateKey(props.day.date) === getDateKey(selectedDate);

            return (
              <CalendarDayButton
                {...props}
                className="data-[selected-single=true]:bg-data data-[selected-single=true]:text-white group-data-[focused=true]/day:!border-transparent group-data-[focused=true]/day:!ring-0 group-data-[focused=true]/day:!ring-transparent focus-visible:!border-transparent focus-visible:!ring-0 focus-visible:!ring-transparent focus-visible:!outline-none data-[selected-single=true]:shadow-none"
                onClick={event => {
                  if (isSelected) {
                    event.preventDefault();
                    event.currentTarget.blur();
                    onSelectDate(null);
                    return;
                  }

                  props.onClick?.(event);
                }}
              />
            );
          },
        }}
        className="mx-auto [--cell-size:--spacing(9)]"
      />

      {selectedDate && (
        <p className="bg-sand text-smoke mt-2 rounded-lg px-2.5 py-2 text-xs">
          {selectedInterviewCount} interview{selectedInterviewCount === 1 ? '' : 's'} on{' '}
          {formatDate(selectedDate, { weekday: true })}
        </p>
      )}
    </div>
  );
}
