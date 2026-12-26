/**
 * @fileoverview Wires a {@link useDocuments} result to the shared documents card.
 */

import { toast } from 'sonner';
import { SubmittedDocumentsCard } from '@/components/applicant-profile/SubmittedDocumentsCard';
import type { useDocuments } from '@/components/kanban/hooks/useDocuments';

/** Connects the document query and mutations to the submitted-documents card. */
export function ApplicationDocumentsCard({ docs }: { docs: ReturnType<typeof useDocuments> }) {
  return (
    <SubmittedDocumentsCard
      documents={docs.query.data}
      onUpload={(file, type) =>
        docs.uploadMutation.mutate(
          { file, documentType: type },
          {
            onError: () =>
              toast.error('Upload failed', {
                description: 'Please try again.',
              }),
          },
        )
      }
      onDelete={id =>
        docs.deleteMutation.mutate(
          { documentId: id },
          {
            onError: () =>
              toast.error('Delete failed', {
                description: 'Please try again.',
              }),
          },
        )
      }
      onDownload={docs.download}
      isUploading={docs.uploadMutation.isPending}
      isDeleting={docs.deleteMutation.isPending}
      isUploadError={docs.uploadMutation.isError}
      isDeleteError={docs.deleteMutation.isError}
    />
  );
}
