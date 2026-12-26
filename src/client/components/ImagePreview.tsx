/** @fileoverview Large image preview shown inside the shared image upload modal. */

import { cn } from '@/lib/utils';
import { PersonIcon } from '@/components/ui/person-icon';

interface ImagePreviewProps {
  variant: 'avatar' | 'banner';
  src: string | null | undefined;
  alt: string;
  isPreviewing: boolean;
  isSaving: boolean;
}

/**
 * Renders the modal's large image preview for either the square avatar variant
 * (profile picture / company logo) or the wide banner variant, including the
 * placeholder fallback (avatar only) and the saving overlay.
 *
 * @param props - Preview props.
 * @param props.variant - Whether the preview is sized/styled as a square avatar or a banner.
 * @param props.src - The image URL to display (preview or persisted), if any.
 * @param props.alt - Base alt text for the persisted image; the preview state appends " preview".
 * @param props.isPreviewing - Whether the shown image is a not-yet-saved selection.
 * @param props.isSaving - Whether an upload is in flight (shows the saving overlay).
 * @returns The preview element for the requested variant.
 */
export function ImagePreview({ variant, src, alt, isPreviewing, isSaving }: ImagePreviewProps) {
  const savingOverlay = isSaving && (
    <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-sm font-medium text-white">
      Saving…
    </span>
  );
  const imageAlt = isPreviewing ? `${alt} preview` : alt;

  if (variant === 'avatar') {
    return (
      <div
        className={cn(
          'relative flex size-48 items-center justify-center overflow-hidden rounded-lg',
          src ? 'bg-white' : 'bg-sand text-smoke',
        )}
      >
        {src ? (
          <img src={src} alt={imageAlt} className="h-full w-full object-cover" />
        ) : (
          <PersonIcon className="size-20" />
        )}
        {savingOverlay}
      </div>
    );
  }

  return (
    <div className="bg-sand relative h-40 w-full overflow-hidden rounded-lg">
      {src && <img src={src} alt={imageAlt} className="h-full w-full object-cover" />}
      {savingOverlay}
    </div>
  );
}
