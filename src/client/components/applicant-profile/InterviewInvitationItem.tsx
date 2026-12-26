/**
 * Single interview invitation row for InterviewInvitationSection. Renders the
 * appointment title, company/role context, schedule, location, and contact
 * email, plus actions to join the call and open the related application on the
 * board. Navigation reuses landing's board deep-link (route `/applicant` with
 * router state), keeping the boardStore-driven detail panel as the single nav
 * model. Part of the InterviewInvitations feature on the applicant profile.
 */

import { CalendarClock, ExternalLink, Mail, MapPin, Video } from 'lucide-react';
import { Link } from 'react-router';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { SECONDARY_BTN_CLS, GHOST_BTN_CLS } from '@/components/company/types';
import type { InterviewInvitation } from '@/models/application';
import { formatDateTimeRange } from '@/utils/formatDate';

interface InterviewInvitationItemProps {
  invitation: InterviewInvitation;
  isPast: boolean;
  isHighlighted: boolean;
}

export function InterviewInvitationItem({
  invitation,
  isPast,
  isHighlighted,
}: InterviewInvitationItemProps) {
  const { application, appointment } = invitation;
  const hasLocation = Boolean(appointment.location?.trim());
  const hasCallLink = Boolean(appointment.callLink?.trim());

  return (
    <div
      className={cn(
        'rounded-lg border p-4 transition-colors',
        isPast ? 'bg-sand/60' : 'bg-card',
        isHighlighted ? 'border-data ring-data/20 ring-2' : 'border-border',
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-lg',
            isPast ? 'bg-sand text-smoke' : 'bg-data/10 text-data',
          )}
        >
          <CalendarClock className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
          <p
            className={cn(
              'font-display min-w-0 text-sm font-semibold',
              isPast ? 'text-smoke' : 'text-ink',
            )}
          >
            {appointment.title}
          </p>
          <p className="text-smoke mt-1 truncate text-sm">
            {application.companyName} · {application.jobTitle}
          </p>
        </div>
      </div>

      <div className="text-smoke mt-4 grid gap-2 text-sm">
        <div className="flex min-w-0 items-center gap-2">
          <CalendarClock className="size-4 shrink-0" />
          <span className="min-w-0">
            {formatDateTimeRange(appointment.startDateTime, appointment.endDateTime)}
          </span>
        </div>

        {hasLocation && (
          <div className="flex min-w-0 items-center gap-2">
            <MapPin className="size-4 shrink-0" />
            <span className="min-w-0 truncate">{appointment.location}</span>
          </div>
        )}

        {application.companyContactEmail && (
          <a
            href={`mailto:${application.companyContactEmail}`}
            className={cn(
              'hover:text-ink flex min-w-0 items-center gap-2 rounded-full transition-colors',
              FOCUS_RING_CLS,
            )}
          >
            <Mail className="size-4 shrink-0" />
            <span className="min-w-0 truncate">{application.companyContactEmail}</span>
          </a>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {hasCallLink && (
          <a
            href={appointment.callLink}
            target="_blank"
            rel="noreferrer"
            className={cn(SECONDARY_BTN_CLS, 'font-display gap-1.5')}
          >
            <Video className="size-4" />
            Join call
          </a>
        )}

        <Link
          to="/applicant"
          state={{ applicationId: application.id }}
          className={cn(GHOST_BTN_CLS, 'font-display gap-1.5')}
        >
          <ExternalLink className="size-4" />
          View application
        </Link>
      </div>
    </div>
  );
}
