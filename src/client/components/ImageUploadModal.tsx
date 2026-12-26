/**
 * @fileoverview Shared upload/update/remove modal for square avatar (profile
 * picture / company logo) and wide banner images. Owns the local file-selection
 * state machine and modal chrome; the caller supplies copy plus the save/remove
 * mutations so the same control serves the applicant profile and company header.
 */

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { ACCEPTED_TYPES } from '@/utils/validateImageFile';
import { useImageFileSelection } from '@/hooks/useImageFileSelection';
import { ImagePreview } from './ImagePreview';
import { ImageUploadActions } from './ImageUploadActions';

export interface ImageUploadModalProps {
  /** Whether the modal is currently open (owned by the trigger's parent). */
  isOpen: boolean;
  /** Dismisses the modal without saving. */
  onClose: () => void;
  /** Dialog heading, e.g. "Profile photo" or "Company logo". */
  title: string;
  /** Image noun used in button labels, e.g. "photo", "logo", "banner". */
  noun: string;
  /** Base alt text for the persisted image, e.g. "Company logo". */
  alt: string;
  /** Preview shape: square avatar or wide banner. */
  variant: 'avatar' | 'banner';
  /** The currently persisted image URL, if any. */
  currentUrl?: string | null;
  /** Whether a save/upload mutation is in flight. */
  isSaving: boolean;
  /** Whether a remove mutation is in flight. */
  isRemoving: boolean;
  /** Persists the selected file. The caller closes the modal on success. */
  onSave: (file: File) => void;
  /** Removes the persisted image. The caller closes the modal on success. */
  onRemove: () => void;
}

/**
 * Renders the shared image upload modal: a large preview plus a contextual
 * action bar (cancel/save while previewing a selection, or upload/update and an
 * optional remove when viewing the current image). File selection, object-URL
 * lifecycle, escape-to-close, and client-side validation are handled here.
 *
 * @param props - Modal props.
 * @returns The image upload modal, mounted only while `isOpen`.
 */
export function ImageUploadModal({
  isOpen,
  onClose,
  title,
  noun,
  alt,
  variant,
  currentUrl,
  isSaving,
  isRemoving,
  onSave,
  onRemove,
}: ImageUploadModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { objectUrl, selectedFile, selectFromInput, reset } = useImageFileSelection({
    onInvalid: error => toast.error(error.title, { description: error.description }),
  });

  const isPreviewing = objectUrl !== null;
  const hasImage = Boolean(currentUrl);
  const modalImage = objectUrl ?? currentUrl;

  // Discard any pending selection whenever the modal is dismissed, including
  // when the caller closes it after a successful save.
  useEffect(() => {
    if (!isOpen) reset();
  }, [isOpen, reset]);

  function handleClose() {
    if (isSaving) return; // don't interrupt an in-flight upload
    reset();
    onClose();
  }

  // Escape closes the modal (matches the app's other dialogs).
  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') handleClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- handleClose is stable within the render
  }, [isOpen]);

  function handleSave() {
    if (!selectedFile) return;
    onSave(selectedFile);
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="image-upload-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-110 bg-black/40"
            onClick={handleClose}
            aria-hidden="true"
          />

          <motion.div
            key="image-upload-dialog"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className={cn(
              'bg-card border-border fixed top-1/2 left-1/2 z-110 w-full -translate-x-1/2 -translate-y-1/2 rounded-lg border',
              variant === 'banner' ? 'max-w-lg' : 'max-w-md',
            )}
            role="dialog"
            aria-modal="true"
            aria-labelledby="image-upload-title"
          >
            {/* Header */}
            <div className="border-border flex items-center justify-between border-b px-6 py-4">
              <h2 id="image-upload-title" className="font-display text-ink text-lg font-semibold">
                {title}
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={handleClose}
                disabled={isSaving}
                className={cn(
                  'hover:bg-sand text-smoke hover:text-ink rounded-full px-2.5 py-1 text-sm font-medium transition-colors disabled:opacity-50',
                  FOCUS_RING_CLS,
                )}
              >
                Close
              </button>
            </div>

            {/* Large preview */}
            <div className="flex items-center justify-center px-6 py-8">
              <ImagePreview
                variant={variant}
                src={modalImage}
                alt={alt}
                isPreviewing={isPreviewing}
                isSaving={isSaving}
              />
            </div>

            {/* Action bar */}
            <div className="border-border flex border-t px-6 py-4">
              <ImageUploadActions
                isPreviewing={isPreviewing}
                isSaving={isSaving}
                isRemoving={isRemoving}
                hasImage={hasImage}
                noun={noun}
                onCancel={reset}
                onSave={handleSave}
                onUpload={() => inputRef.current?.click()}
                onRemove={onRemove}
              />
            </div>

            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED_TYPES.join(',')}
              className="hidden"
              onChange={selectFromInput}
              aria-hidden="true"
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
