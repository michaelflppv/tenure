/** @fileoverview Card rendering a single applicant document with a download action in the company review view. */

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { PRIMARY_BTN_CLS } from '@/components/company/types';
import type { ApplicantDocument } from '@/models/companyApplications';
import { formatFileSize } from '@/utils/formatFileSize';
import { fileExtension } from '@/utils/fileExtension';

/**
 * Renders a downloadable applicant document. The download itself is delegated to
 * the caller so the card owns only its transient "downloading" UI state.
 *
 * @param doc        - The document to display.
 * @param onDownload - Triggers the download; resolves when the attempt completes.
 */
export function DocumentCard({
  doc,
  onDownload,
}: {
  doc: ApplicantDocument;
  onDownload: () => Promise<unknown>;
}) {
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    setDownloading(true);
    try {
      await onDownload();
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="border-border bg-sand flex flex-col items-start gap-3 rounded-lg border p-4">
      <span className="font-display bg-paper text-ink rounded-full px-2 py-0.5 text-xs">
        {fileExtension(doc.fileName)}
      </span>
      <div className="w-full min-w-0">
        <p className="font-display text-ink truncate text-sm font-medium">{doc.fileName}</p>
        <p className="text-smoke mt-0.5 text-xs">{formatFileSize(doc.fileSize)}</p>
      </div>
      <button
        onClick={handleDownload}
        disabled={downloading}
        className={cn(
          PRIMARY_BTN_CLS,
          'bg-charcoal hover:bg-charcoal/90 rounded-full px-3 py-1.5 text-xs',
        )}
      >
        {downloading ? 'Saving…' : 'Download'}
      </button>
    </div>
  );
}
