/** @fileoverview Upload/update/remove action bar for the shared image upload modal. */

import { cn, FOCUS_RING_CLS } from '@/lib/utils';

interface ImageUploadActionsProps {
  isPreviewing: boolean;
  isSaving: boolean;
  isRemoving: boolean;
  hasImage: boolean;
  noun: string;
  onCancel: () => void;
  onSave: () => void;
  onUpload: () => void;
  onRemove: () => void;
}

/**
 * Renders the modal action bar: cancel/save while previewing a selection, or
 * upload/update plus an optional remove control when viewing the current image.
 *
 * @param props - Action-bar props.
 * @param props.isPreviewing - Whether a not-yet-saved selection is shown.
 * @param props.isSaving - Whether an upload is in flight.
 * @param props.isRemoving - Whether a removal is in flight.
 * @param props.hasImage - Whether a persisted image currently exists.
 * @param props.noun - The image noun used in button labels (e.g. "logo").
 * @param props.onCancel - Discards the current preview selection.
 * @param props.onSave - Persists the previewed selection.
 * @param props.onUpload - Opens the file picker.
 * @param props.onRemove - Removes the persisted image.
 * @returns The action-bar content for the current modal state.
 */
export function ImageUploadActions({
  isPreviewing,
  isSaving,
  isRemoving,
  hasImage,
  noun,
  onCancel,
  onSave,
  onUpload,
  onRemove,
}: ImageUploadActionsProps) {
  if (isPreviewing) {
    return (
      <div className="flex w-full items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className={cn(
            'hover:bg-sand rounded-full px-4 py-2 text-sm text-[#616161] transition-colors hover:text-[#121212] disabled:opacity-60',
            FOCUS_RING_CLS,
          )}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className={cn(
            'rounded-full bg-[#18181b] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#18181b]/90 disabled:opacity-60',
            FOCUS_RING_CLS,
          )}
        >
          {isSaving ? 'Saving…' : `Save ${noun}`}
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full items-center justify-center gap-3">
      <button
        type="button"
        onClick={onUpload}
        className={cn(
          'rounded-full bg-[#18181b] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#18181b]/90',
          FOCUS_RING_CLS,
        )}
      >
        {hasImage ? `Update ${noun}` : `Upload ${noun}`}
      </button>
      {hasImage && (
        <button
          type="button"
          onClick={onRemove}
          disabled={isRemoving}
          className={cn(
            'rounded-full px-4 py-2 text-sm font-medium text-[#616161] transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-60',
            FOCUS_RING_CLS,
          )}
        >
          {isRemoving ? 'Removing…' : 'Delete'}
        </button>
      )}
    </div>
  );
}
