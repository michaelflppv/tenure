/**
 * @fileoverview Submitted documents card for the applicant profile page.
 * Supports click-to-upload and drag-and-drop.
 */

import { toast } from 'sonner';
import { cn, FOCUS_RING_CLS } from '@/lib/utils.ts';
import {
  useDeleteApplicantProfileDocument,
  useDownloadApplicantProfileDocument,
  useUploadApplicantProfileDocument,
} from '@/hooks/useApplicantProfile.ts';
import { DOCUMENT_TYPE_LABELS } from '@/models/application.ts';
import type { ApplicantProfileDocument } from '@/models/applicantProfile.ts';
import type { DocumentType } from '@/models/application.ts';
import { formatFileSize } from '@/utils/formatFileSize';
import { fileExtension } from '@/utils/fileExtension';
import { DocumentUploadControl } from '../DocumentUploadControl';

interface SubmittedDocumentsCardProps {
  documents?: ApplicantProfileDocument[];
  /** If provided, replaces the internal profile upload mutation. */
  onUpload?: (file: File, type: DocumentType) => void;
  /** If provided, replaces the internal profile delete mutation. */
  onDelete?: (documentId: string) => void;
  /** If provided, replaces the internal profile download helper. */
  onDownload?: (doc: ApplicantProfileDocument) => Promise<void>;
  isUploading?: boolean;
  isDeleting?: boolean;
  isUploadError?: boolean;
  isDeleteError?: boolean;
}

const ACTION_BTN_CLS = cn(
  'hover:bg-sand rounded-full px-2.5 py-1.5 text-xs font-medium text-[#616161] transition-colors hover:text-[#121212] disabled:opacity-50',
  FOCUS_RING_CLS,
);

export function SubmittedDocumentsCard({
  documents = [],
  onUpload,
  onDelete,
  onDownload,
  isUploading: externalIsUploading,
  isDeleting: externalIsDeleting,
  isUploadError: externalIsUploadError,
  isDeleteError: externalIsDeleteError,
}: SubmittedDocumentsCardProps) {
  // Internal profile hooks — always called (React rules), idle when overrides are active.
  const {
    mutate: internalUpload,
    isPending: internalIsUploading,
    isError: internalIsUploadError,
  } = useUploadApplicantProfileDocument();
  const {
    mutate: internalDelete,
    isPending: internalIsDeleting,
    isError: internalIsDeleteError,
  } = useDeleteApplicantProfileDocument();
  const internalDownload = useDownloadApplicantProfileDocument();

  // Prefer external overrides; fall back to internal profile behaviour.
  const handleUpload =
    onUpload ?? ((file: File, type: DocumentType) => internalUpload({ file, documentType: type }));
  const handleDelete = onDelete ?? ((id: string) => internalDelete(id));
  const resolvedDownload = onDownload ?? internalDownload;
  const isUploading = externalIsUploading ?? internalIsUploading;
  const isDeleting = externalIsDeleting ?? internalIsDeleting;
  const isUploadError = externalIsUploadError ?? internalIsUploadError;
  const isDeleteError = externalIsDeleteError ?? internalIsDeleteError;

  async function handleDownload(doc: ApplicantProfileDocument) {
    try {
      await resolvedDownload(doc);
    } catch {
      toast.error('Download failed', { description: 'Please try again.' });
    }
  }

  return (
    <div className="bg-card border-border rounded-lg border p-6">
      <h3 className="font-display mb-4 text-base font-semibold text-[#121212]">
        Submitted Documents
      </h3>

      <div className="space-y-4">
        {documents.length > 0 && (
          <div className="space-y-3">
            {documents.map(doc => (
              <div key={doc.id} className="border-border rounded-lg border p-4">
                <div className="flex items-center gap-3">
                  <div className="bg-sand flex size-12 shrink-0 items-center justify-center rounded-lg text-[#121212]">
                    <span className="font-display text-xs font-semibold tracking-wide">
                      {fileExtension(doc.fileName, 4)}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display truncate text-sm font-semibold text-[#121212]">
                      {doc.fileName}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#616161]">
                      {DOCUMENT_TYPE_LABELS[doc.documentType]} ·{' '}
                      <span className="tabular-nums">{formatFileSize(doc.fileSize)}</span>
                    </p>
                  </div>
                </div>
                <div className="border-border mt-3 flex items-center justify-center gap-1 border-t pt-2">
                  <button
                    type="button"
                    className={ACTION_BTN_CLS}
                    aria-label={`Download ${doc.fileName}`}
                    onClick={() => void handleDownload(doc)}
                  >
                    Download
                  </button>
                  <button
                    type="button"
                    className={cn(ACTION_BTN_CLS, 'hover:bg-red-50 hover:text-red-700')}
                    aria-label={`Delete ${doc.fileName}`}
                    disabled={isDeleting}
                    onClick={() => handleDelete(doc.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <DocumentUploadControl onUpload={handleUpload} disabled={isUploading} />

        {(isUploadError || isDeleteError) && (
          <p className="text-sm text-red-700">
            Could not update submitted documents. Please try again.
          </p>
        )}
      </div>
    </div>
  );
}
