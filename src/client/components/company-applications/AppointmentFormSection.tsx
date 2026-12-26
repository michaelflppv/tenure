/**
 * @fileoverview Form component for scheduling an interview appointment within the
 * applicant full-screen view.
 */

import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import {
  FIELD_LABEL_CLS,
  INPUT_CLS,
  PRIMARY_BTN_CLS,
  SECONDARY_BTN_CLS,
} from '@/components/company/types';
import { SECTION_LABEL_CLS } from '@/components/kanban/types';
import { useCompanyAppointment } from './hooks/useCompanyAppointment';
import type { CompanyAppointment, UpsertAppointmentBody } from '@/api/companyApplications.ts';
import { formatDateTimeRange } from '@/utils/formatDate';

interface AppointmentFormSectionProps {
  applicationId: string;
  postingId: string;
  /** True only when the application is currently in the Interview stage. */
  isEditable: boolean;
}

type SaveStatus = 'idle' | 'saving' | 'saved';

interface DraftFields {
  title: string;
  startDateTime: string;
  endDateTime: string;
  callLink: string;
  location: string;
}

/** Formats an ISO datetime string to the value expected by datetime-local inputs. */
function toInputValue(iso: string | undefined): string {
  if (!iso) return '';
  return iso.slice(0, 16);
}

/**
 * Read-only display card for a single sent CompanyAppointment.
 *
 * @param appt - The sent appointment to display.
 */
function AppointmentHistoryCard({ appt }: { appt: CompanyAppointment }) {
  return (
    <div className="border-border bg-sand mb-3 rounded-lg border p-4">
      <p className="font-display text-ink text-sm font-medium">{appt.title}</p>
      <p className="text-smoke mt-1 text-xs">
        {formatDateTimeRange(appt.startDateTime, appt.endDateTime)}
      </p>
      {appt.location && <p className="text-smoke text-xs">{appt.location}</p>}
      {appt.callLink && (
        <a
          href={appt.callLink}
          target="_blank"
          rel="noopener noreferrer"
          className="text-charcoal text-xs underline-offset-2 hover:underline"
        >
          {appt.callLink}
        </a>
      )}
      <span className="font-display border-data/20 bg-data/10 text-data mt-2 inline-block rounded-full border px-2 py-0.5 text-xs font-medium">
        Sent
      </span>
    </div>
  );
}

/**
 * Company-facing section for scheduling one or more interview rounds.
 * Renders history cards for sent appointments and an editable draft form.
 */
export function AppointmentFormSection({
  applicationId,
  postingId,
  isEditable,
}: AppointmentFormSectionProps) {
  const { query, upsertMutation, sendMutation } = useCompanyAppointment(applicationId, postingId);

  const [localDraft, setLocalDraft] = useState<DraftFields | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [showNewRound, setShowNewRound] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  // Split server data into sent history and the active unsent draft.
  const appointments: CompanyAppointment[] = query.data ?? [];
  const sentAppointments = appointments
    .filter(a => a.sentAt)
    .sort((a, b) => new Date(a.sentAt!).getTime() - new Date(b.sentAt!).getTime());
  const serverDraft = appointments.find(a => !a.sentAt);
  const allSent = appointments.length > 0 && appointments.every(a => a.sentAt);

  // True when the user is actively filling in a round that has no server draft yet:
  // either the very first round (no appointments exist) or a new round the user has
  // explicitly requested before the auto-save PUT has fired.
  const isNewRoundActive = showNewRound || appointments.length === 0;

  // Preserve localDraft during an active new round so field inputs retain their values
  // before the first auto-save creates a serverDraft. Only null it out once all rounds
  // are fully sent and no new round is in progress (clears stale state from the last round).
  const effectiveLocalDraft = serverDraft !== undefined || isNewRoundActive ? localDraft : null;
  const serverFields: DraftFields = {
    title: serverDraft?.title ?? '',
    startDateTime: toInputValue(serverDraft?.startDateTime),
    endDateTime: toInputValue(serverDraft?.endDateTime),
    callLink: serverDraft?.callLink ?? '',
    location: serverDraft?.location ?? '',
  };
  const fields = effectiveLocalDraft ?? serverFields;

  const canSend = fields.title.trim().length > 0 && fields.startDateTime.length > 0;
  const displayStatus: SaveStatus = upsertMutation.isPending ? 'saving' : saveStatus;

  // Show the form when editable and there is either an unsent server draft, an
  // explicitly requested new round, or no rounds at all yet (first-time entry).
  const showForm = isEditable && (serverDraft !== undefined || isNewRoundActive);

  function buildBody(f: DraftFields): UpsertAppointmentBody {
    return {
      title: f.title.trim(),
      startDateTime: f.startDateTime ? new Date(f.startDateTime).toISOString() : '',
      endDateTime: f.endDateTime ? new Date(f.endDateTime).toISOString() : undefined,
      callLink: f.callLink.trim() || undefined,
      location: f.location.trim() || undefined,
    };
  }

  /** Updates a single field in the local draft and schedules an auto-save after 1 s. */
  function handleFieldChange(field: keyof DraftFields, value: string) {
    const updated = { ...(effectiveLocalDraft ?? serverFields), [field]: value };
    setLocalDraft(updated);

    if (!updated.title.trim() || !updated.startDateTime) return;

    setSaveStatus('idle');
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      upsertMutation.mutate(buildBody(updated), {
        onSuccess: () => {
          setSaveStatus('saved');
          setTimeout(() => setSaveStatus('idle'), 2000);
        },
      });
    }, 1000);
  }
  return (
    <div className="border-border bg-paper mb-4 rounded-lg border p-6">
      {/* Section header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className={SECTION_LABEL_CLS}>Schedule Interview</h3>
        <div className="flex items-center gap-2">
          {displayStatus === 'saving' && <span className="text-smoke text-xs">Saving…</span>}
          {displayStatus === 'saved' && <span className="text-data text-xs">Saved</span>}
        </div>
      </div>

      {/* History cards — ordered oldest-first (server returns them in insertion order) */}
      {sentAppointments.map(appt => (
        <AppointmentHistoryCard key={appt.id} appt={appt} />
      ))}

      {/* Editable draft form */}
      {showForm && (
        <>
          {sentAppointments.length > 0 && (
            <p className={cn(SECTION_LABEL_CLS, 'mb-3')}>Round {sentAppointments.length + 1}</p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Title */}
            <div className="sm:col-span-2">
              <label className={cn(FIELD_LABEL_CLS, 'mb-1 block')}>
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={fields.title}
                onChange={e => handleFieldChange('title', e.target.value)}
                placeholder="e.g. Technical Interview Round 1"
                className={cn(INPUT_CLS, 'rounded-lg')}
              />
            </div>

            {/* Start date/time */}
            <div>
              <label className={cn(FIELD_LABEL_CLS, 'mb-1 block')}>
                Date — Start <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={fields.startDateTime}
                onChange={e => handleFieldChange('startDateTime', e.target.value)}
                className={cn(INPUT_CLS, 'rounded-lg')}
              />
            </div>

            {/* End date/time */}
            <div>
              <label className={cn(FIELD_LABEL_CLS, 'mb-1 block')}>Date — End</label>
              <input
                type="datetime-local"
                value={fields.endDateTime}
                onChange={e => handleFieldChange('endDateTime', e.target.value)}
                className={cn(INPUT_CLS, 'rounded-lg')}
              />
            </div>

            {/* Call link */}
            <div>
              <label className={cn(FIELD_LABEL_CLS, 'mb-1 block')}>Call link</label>
              <input
                type="url"
                value={fields.callLink}
                onChange={e => handleFieldChange('callLink', e.target.value)}
                placeholder="https://meet.google.com/…"
                className={cn(INPUT_CLS, 'rounded-lg')}
              />
            </div>

            {/* Location */}
            <div>
              <label className={cn(FIELD_LABEL_CLS, 'mb-1 block')}>Location</label>
              <input
                type="text"
                value={fields.location}
                onChange={e => handleFieldChange('location', e.target.value)}
                placeholder="Office address or Remote"
                className={cn(INPUT_CLS, 'rounded-lg')}
              />
            </div>
          </div>

          {/* Send button */}
          <div className="mt-4 flex justify-end">
            <button
              onClick={() =>
                sendMutation.mutate(undefined, {
                  onSuccess: () => {
                    setShowNewRound(false);
                    setLocalDraft(null);
                  },
                })
              }
              disabled={!canSend || sendMutation.isPending}
              className={cn(PRIMARY_BTN_CLS, 'bg-charcoal hover:bg-charcoal/90 rounded-full')}
            >
              {sendMutation.isPending ? 'Sending…' : 'Send Appointment'}
            </button>
          </div>
        </>
      )}

      {/* "Add Another Interview Round" button — only when all existing rounds are sent */}
      {isEditable && allSent && !showNewRound && (
        <div className="mt-3 flex justify-start">
          <button
            onClick={() => setShowNewRound(true)}
            className={cn(SECONDARY_BTN_CLS, 'rounded-full')}
          >
            + Add Another Interview Round
          </button>
        </div>
      )}

      {/* Empty state: not editable and no appointments yet */}
      {!isEditable && appointments.length === 0 && (
        <p className="text-smoke text-xs">No interview appointments scheduled yet.</p>
      )}
    </div>
  );
}
