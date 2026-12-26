/** @fileoverview Shared file validation for avatar/logo/banner image uploads. */

export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

/** A validation failure describing why an image file was rejected. */
export interface ImageValidationError {
  title: string;
  description: string;
}

/**
 * Validates a candidate image file against the accepted MIME types and size limit.
 *
 * @param file - The file selected by the user.
 * @returns An error describing the failure, or null when the file is valid.
 */
export function validateImageFile(file: File): ImageValidationError | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return { title: 'Unsupported file type', description: 'Use a JPG, PNG, or WebP image.' };
  }
  if (file.size > MAX_SIZE_BYTES) {
    return { title: 'Image too large', description: 'Choose an image under 5 MB.' };
  }
  return null;
}
