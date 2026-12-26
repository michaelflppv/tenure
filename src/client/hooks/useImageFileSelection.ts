/**
 * @fileoverview Hook managing image file selection: validation, a preview
 * object URL with automatic cleanup, and the selected file for later upload.
 */

import { useCallback, useEffect, useState } from 'react';
import type { ImageValidationError } from '@/utils/validateImageFile';
import { validateImageFile } from '@/utils/validateImageFile';

interface UseImageFileSelectionOptions {
  /** Called when a chosen file fails validation, e.g. to surface a toast. */
  onInvalid?: (error: ImageValidationError) => void;
}

interface UseImageFileSelection {
  /** Object URL for the current selection, or null when nothing is selected. Revoked automatically. */
  objectUrl: string | null;
  /** The currently selected, validated file, or null. */
  selectedFile: File | null;
  /** Validates and stores the file chosen in a file input, clearing the input for re-selection. */
  selectFromInput: (event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Clears the current selection and revokes its preview URL. */
  reset: () => void;
}

/**
 * Manages the client-side lifecycle of an image file selection: validation
 * against the shared rules, a preview object URL that is revoked on change and
 * on unmount, and the selected `File` for later upload. Shared by the standalone
 * image upload modal and the inline company-profile edit pickers so the blob
 * lifecycle and validation live in exactly one place.
 *
 * @param options - Optional callbacks, e.g. `onInvalid` to surface rejected files.
 * @returns The current selection state plus `selectFromInput` and `reset` handlers.
 */
export function useImageFileSelection(
  options: UseImageFileSelectionOptions = {},
): UseImageFileSelection {
  const { onInvalid } = options;
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Revoke the object URL when it changes or the component unmounts.
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const reset = useCallback(() => {
    setObjectUrl(null);
    setSelectedFile(null);
  }, []);

  const selectFromInput = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = ''; // allow re-selecting the same file later
      if (!file) return;

      const validationError = validateImageFile(file);
      if (validationError) {
        onInvalid?.(validationError);
        return;
      }

      setSelectedFile(file);
      setObjectUrl(URL.createObjectURL(file));
    },
    [onInvalid],
  );

  return { objectUrl, selectedFile, selectFromInput, reset };
}
