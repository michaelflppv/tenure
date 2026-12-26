/**
 * @fileoverview Personal information card for the applicant profile page.
 */

import { useState } from 'react';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { formatLocation } from '@/utils/formatLocation';
import type { ApplicantLocationValue, ApplicantProfile } from '../../models/applicantProfile';
import type { User } from '../../models/auth';
import { useUpdateApplicantProfile } from '../../hooks/useApplicantProfile';
import { LocationAutocompleteInput } from '@/components/location/LocationAutocompleteInput';
import { ProfileInfoItem } from './ProfileInfoItem';

interface PersonalInfoCardProps {
  user?: User | null;
  profile?: ApplicantProfile | null;
}

const FIELD_LABEL_CLS = 'font-display text-xs tracking-widest text-[#616161] uppercase';
const INPUT_CLS = cn(
  'border-border bg-sand w-full rounded-lg border px-3 py-2 text-sm text-[#121212] placeholder:text-[#616161]',
  FOCUS_RING_CLS,
);

/** Extracts the editable form values. */
function getFormValues(user?: User | null, profile?: ApplicantProfile | null) {
  return {
    firstName: profile?.firstName ?? '',
    lastName: profile?.lastName ?? '',
    phoneNumber: user?.phoneNumber ?? '',
    location: (profile?.location ?? null) as ApplicantLocationValue,
  };
}

/** Editable text input row used inside the edit form. */
function EditField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={FIELD_LABEL_CLS}>
        {label}
      </label>
      <input id={id} value={value} onChange={e => onChange(e.target.value)} className={INPUT_CLS} />
    </div>
  );
}

/** Displays a read-only value inside the edit form. */
function ReadOnlyField({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className={FIELD_LABEL_CLS}>{label}</span>
      <div className="border-border bg-sand text-smoke w-full rounded-lg border px-3 py-2 text-sm font-medium">
        {value || 'Not provided'}
      </div>
    </div>
  );
}

export function PersonalInfoCard({ user, profile }: PersonalInfoCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formValues, setFormValues] = useState(() => getFormValues(user, profile));
  const { mutate: updateProfile, isPending, isError } = useUpdateApplicantProfile();

  /** Updates a single text field in the local form state. */
  const updateField = (field: 'firstName' | 'lastName' | 'phoneNumber', value: string) => {
    setFormValues(current => ({ ...current, [field]: value }));
  };

  /** Updates the structured location value in the local form state. */
  const updateLocation = (location: ApplicantLocationValue) => {
    setFormValues(current => ({ ...current, location }));
  };

  /** Opens edit mode with the latest saved profile values. */
  const handleStartEditing = () => {
    setFormValues(getFormValues(user, profile));
    setIsEditing(true);
  };

  /** Leaves edit mode and removes unsaved changes. */
  const handleCancel = () => {
    setFormValues(getFormValues(user, profile));
    setIsEditing(false);
  };

  /** Sends the edited profile values to the backend and closes on success. */
  const handleSave = () => {
    updateProfile(formValues, {
      onSuccess: () => setIsEditing(false),
    });
  };

  return (
    <div className="bg-card border-border rounded-lg border p-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h3 className="font-display text-ink text-base font-semibold">Personal Information</h3>
        {isEditing ? (
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              disabled={isPending}
              className={cn(
                'bg-charcoal hover:bg-charcoal/90 rounded-full px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-60',
                FOCUS_RING_CLS,
              )}
            >
              {isPending ? 'Saving…' : 'Save'}
            </button>
            <button
              onClick={handleCancel}
              disabled={isPending}
              className={cn(
                'hover:bg-sand text-smoke hover:text-ink rounded-full px-3 py-2 text-sm transition-colors disabled:opacity-60',
                FOCUS_RING_CLS,
              )}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={handleStartEditing}
            className={cn(
              'border-border hover:bg-sand text-smoke hover:text-ink flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition-colors',
              FOCUS_RING_CLS,
            )}
          >
            Edit Profile
          </button>
        )}
      </div>

      <div className="grid gap-4">
        {isEditing ? (
          <>
            <EditField
              id="firstName"
              label="First Name"
              value={formValues.firstName}
              onChange={v => updateField('firstName', v)}
            />
            <EditField
              id="lastName"
              label="Last Name"
              value={formValues.lastName}
              onChange={v => updateField('lastName', v)}
            />
            <ReadOnlyField label="Email" value={user?.email} />
            <EditField
              id="phoneNumber"
              label="Phone"
              value={formValues.phoneNumber}
              onChange={v => updateField('phoneNumber', v)}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="location" className={FIELD_LABEL_CLS}>
                Location
              </label>
              <LocationAutocompleteInput
                id="location"
                value={formValues.location}
                onChange={updateLocation}
                placeholder="Search city or address"
              />
            </div>
            {isError && (
              <p className="text-sm text-red-700">Could not save profile changes.</p>
            )}
          </>
        ) : (
          <>
            <ProfileInfoItem label="First Name" value={profile?.firstName} />
            <ProfileInfoItem label="Last Name" value={profile?.lastName} />
            <ProfileInfoItem label="Email" value={user?.email} />
            <ProfileInfoItem label="Phone" value={user?.phoneNumber} />
            <ProfileInfoItem label="Location" value={formatLocation(profile?.location)} />
          </>
        )}
      </div>
    </div>
  );
}
