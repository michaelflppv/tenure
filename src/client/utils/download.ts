/**
 * @fileoverview Browser download helpers.
 */

/**
 * Triggers a browser file-save dialog for an in-memory Blob.
 *
 * @param blob     - Binary data to offer as a download.
 * @param fileName - Suggested file name shown in the save dialog.
 */
export function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
