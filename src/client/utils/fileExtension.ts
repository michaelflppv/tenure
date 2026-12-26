/** @fileoverview Derives an uppercase file-extension badge label from a file name. */

/**
 * Returns the uppercased file extension of a name, or "FILE" when none is
 * present. Pass `maxLength` to cap the label for fixed-width badges.
 *
 * @param fileName - The document file name.
 * @param maxLength - Optional maximum number of characters to keep.
 * @returns The uppercased extension label, optionally truncated.
 */
export function fileExtension(fileName: string, maxLength?: number): string {
  const ext = fileName.includes('.') ? (fileName.split('.').pop() ?? '') : '';
  const label = (ext || 'FILE').toUpperCase();
  return maxLength ? label.slice(0, maxLength) : label;
}
