/**
 * @fileoverview Applicant profile-picture control for the profile header: the
 * clickable avatar trigger plus the shared image upload modal, wired to the
 * applicant profile-picture mutations.
 */

import { useState } from 'react';
import { toast } from 'sonner';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { PersonIcon } from '@/components/ui/person-icon';
import { ImageUploadModal } from '@/components/ImageUploadModal';
import {
  useUpdateApplicantProfile,
  useUpdateApplicantProfilePicture,
} from '@/hooks/useApplicantProfile';

interface ProfilePictureUploadProps {
  profilePictureURL?: string;
  displayName: string;
  initials: string;
}

/**
 * Renders the applicant's profile-picture avatar with an upload/update/remove
 * modal. Owns the modal open state and the profile-picture mutations; the modal
 * itself is the shared {@link ImageUploadModal}.
 *
 * @param props - Control props.
 * @param props.profilePictureURL - The applicant's current profile picture URL, if set.
 * @returns The avatar trigger and its upload modal.
 */
export function ProfilePictureUpload({ profilePictureURL }: ProfilePictureUploadProps) {
  const [isOpen, setIsOpen] = useState(false);
  const savePicture = useUpdateApplicantProfilePicture();
  const removePicture = useUpdateApplicantProfile();

  function handleSave(file: File) {
    savePicture.mutate(file, {
      onSuccess: () => {
        setIsOpen(false);
        toast.success('Profile picture updated');
      },
      onError: () => toast.error('Upload failed', { description: 'Please try again.' }),
    });
  }

  function handleRemove() {
    removePicture.mutate(
      { profilePictureURL: '' },
      {
        onSuccess: () => {
          setIsOpen(false);
          toast.success('Profile picture removed');
        },
        onError: () =>
          toast.error('Could not remove picture', { description: 'Please try again.' }),
      },
    );
  }

  return (
    <>
      {/* Header avatar — opens the Profile photo modal */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Change profile picture"
        className={cn(
          'group relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg',
          profilePictureURL ? 'bg-white' : 'bg-sand text-smoke',
          FOCUS_RING_CLS,
        )}
      >
        {profilePictureURL ? (
          <img src={profilePictureURL} alt="" className="h-full w-full object-cover" />
        ) : (
          <PersonIcon className="size-7" />
        )}
        {/* Persistent, icon-free "Edit" affordance */}
        <span className="absolute inset-x-0 bottom-0 bg-black/40 py-0.5 text-center text-xs font-medium text-white transition-colors duration-200 group-hover:bg-black/60 group-focus-visible:bg-black/60 motion-reduce:transition-none">
          Edit
        </span>
      </button>

      <ImageUploadModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Profile photo"
        noun="photo"
        alt="Profile picture"
        variant="avatar"
        currentUrl={profilePictureURL}
        isSaving={savePicture.isPending}
        isRemoving={removePicture.isPending}
        onSave={handleSave}
        onRemove={handleRemove}
      />
    </>
  );
}
