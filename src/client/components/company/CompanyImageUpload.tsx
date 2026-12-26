/**
 * @fileoverview Inline company logo / banner control for the company header: the
 * clickable image trigger plus the shared image upload modal, wired to the
 * company image mutations.
 */

import { useState } from 'react';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { toast } from 'sonner';
import { PersonIcon } from '@/components/ui/person-icon';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ImageUploadModal } from '@/components/ImageUploadModal';
import { useUpdateCompanyImage, useUpdateCompanyProfile } from '@/hooks/useCompanyProfileMutations';
import type { CompanyProfile } from '@/models/auth';

type ImageKind = 'logo' | 'banner';

interface CompanyImageUploadProps {
  kind: ImageKind;
  profile: CompanyProfile;
}

/** Per-image-kind copy, the profile field each control persists, and the modal preview shape. */
const KIND_COPY: Record<
  ImageKind,
  {
    title: string;
    field: 'logoURL' | 'bannerImageURL';
    noun: string;
    alt: string;
    variant: 'avatar' | 'banner';
  }
> = {
  logo: {
    title: 'Company logo',
    field: 'logoURL',
    noun: 'logo',
    alt: 'Company logo',
    variant: 'avatar',
  },
  banner: {
    title: 'Banner image',
    field: 'bannerImageURL',
    noun: 'banner',
    alt: 'Banner image',
    variant: 'banner',
  },
};

/**
 * Clickable company logo or banner with an upload/update/remove modal. Owns the
 * modal open state and the company image mutations; the modal itself is the
 * shared {@link ImageUploadModal}.
 *
 * @param props - Control props.
 * @param props.kind - Whether this control edits the logo or the banner.
 * @param props.profile - The owning company profile (source of the current image).
 * @returns The inline image control and its modal.
 */
export function CompanyImageUpload({ kind, profile }: CompanyImageUploadProps) {
  const [isOpen, setIsOpen] = useState(false);
  const saveImage = useUpdateCompanyImage();
  const updateProfile = useUpdateCompanyProfile();

  const { title, field, noun, alt, variant } = KIND_COPY[kind];
  const currentUrl = kind === 'logo' ? profile.logoURL : profile.bannerImageURL;

  function handleSave(file: File) {
    saveImage.mutate(
      { file, field },
      {
        onSuccess: () => {
          setIsOpen(false);
          toast.success(`${title} updated`);
        },
        onError: () => toast.error('Upload failed', { description: 'Please try again.' }),
      },
    );
  }

  function handleRemove() {
    updateProfile.mutate({ [field]: '' } as Partial<CompanyProfile>, {
      onSuccess: () => {
        setIsOpen(false);
        toast.success(`${title} removed`);
      },
      onError: () => toast.error('Could not remove image', { description: 'Please try again.' }),
    });
  }

  return (
    <>
      {/* Trigger — clicking the image opens the upload modal */}
      {kind === 'logo' ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Change company logo"
          className={cn(
            'group relative block size-16 shrink-0 overflow-hidden rounded-lg',
            FOCUS_RING_CLS,
          )}
        >
          <Avatar className="border-paper bg-paper size-16 rounded-lg border-2 after:rounded-lg">
            {currentUrl && (
              <AvatarImage src={currentUrl} alt="Logo" className="rounded-lg object-cover" />
            )}
            <AvatarFallback className="bg-sand text-smoke rounded-lg">
              <PersonIcon className="size-7" />
            </AvatarFallback>
          </Avatar>
          <span className="absolute inset-x-0 bottom-0 bg-black/40 py-0.5 text-center text-xs font-medium text-white transition-colors duration-200 group-hover:bg-black/60 group-focus-visible:bg-black/60 motion-reduce:transition-none">
            Edit
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Change banner image"
          className={cn(
            'group bg-sand relative block h-40 w-full overflow-hidden rounded-lg',
            FOCUS_RING_CLS,
          )}
        >
          {currentUrl && (
            <img src={currentUrl} alt="Banner" className="h-full w-full object-cover" />
          )}
          <span className="absolute inset-0 flex items-center justify-center text-sm font-medium text-white opacity-0 transition-opacity duration-200 group-hover:bg-black/30 group-hover:opacity-100 group-focus-visible:bg-black/30 group-focus-visible:opacity-100 motion-reduce:transition-none">
            Edit banner
          </span>
        </button>
      )}

      <ImageUploadModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={title}
        noun={noun}
        alt={alt}
        variant={variant}
        currentUrl={currentUrl}
        isSaving={saveImage.isPending}
        isRemoving={updateProfile.isPending}
        onSave={handleSave}
        onRemove={handleRemove}
      />
    </>
  );
}
