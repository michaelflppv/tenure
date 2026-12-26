/**
 * Date-key and bucketing helpers for the InterviewInvitations feature. These
 * turn an invitation's appointment start time into stable day keys and epoch
 * values used to group, sort, and highlight interviews across the calendar and
 * list. Display-oriented formatting is intentionally delegated to the shared
 * `@/utils/formatDate` utilities; this module only owns the calendar-key logic
 * consumed by InterviewInvitationsCard.
 */

import type { InterviewInvitation } from '@/models/application';

/** Parses an invitation's appointment start into a Date, or null when unparseable. */
export function getValidStartDate(invitation: InterviewInvitation) {
  const date = new Date(invitation.appointment.startDateTime);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Builds a stable local `YYYY-MM-DD` key used to match calendar days. */
export function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/** Returns the invitation's day key, or null when its start date is invalid. */
export function getInvitationDateKey(invitation: InterviewInvitation) {
  const startDate = getValidStartDate(invitation);
  return startDate ? getDateKey(startDate) : null;
}

/** Returns the invitation's start epoch (ms) for sorting, or 0 when invalid. */
export function getInvitationTime(invitation: InterviewInvitation) {
  return getValidStartDate(invitation)?.getTime() ?? 0;
}

/** Whether an invitation's start time is at or after `now`. */
export function isUpcomingInvitation(invitation: InterviewInvitation, now: number) {
  const startDate = getValidStartDate(invitation);
  return startDate ? startDate.getTime() >= now : false;
}
