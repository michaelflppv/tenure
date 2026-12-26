/**
 * @fileoverview Document management hook for a single application.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationKeys } from '@/lib/queryKeys.ts';
import {
  fetchDocuments,
  uploadDocument,
  deleteDocument,
  downloadDocument,
} from '@/api/application.ts';
import type { ApplicationDocument, DocumentType } from '@/models/application';

/**
 * Provides document list, upload, delete, and download operations scoped to a
 * single application.
 *
 * @param applicationId - The MongoDB ObjectId string of the target application,
 *   or `null` when no application is selected. Passing `null` disables the
 *   document query without throwing.
 * @returns An object containing:
 *   - `query` — TanStack Query result for the document list (stale after 30 s).
 *   - `uploadMutation` — Mutation that uploads a file under the given document
 *     type and invalidates the document list on success.
 *   - `deleteMutation` — Mutation that removes a document by id and invalidates
 *     the document list on success.
 *   - `download` — Async helper that fetches and triggers a browser download for
 *     a document identified by its id and original file name.
 */
export function useDocuments(applicationId: string | null) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: applicationKeys.documents(applicationId ?? ''),
    queryFn: () => fetchDocuments(applicationId!),
    enabled: !!applicationId,
    staleTime: 1000 * 30,
  });

  const uploadMutation = useMutation({
    mutationFn: ({ file, documentType }: { file: File; documentType: DocumentType }) =>
      uploadDocument(applicationId!, documentType, file),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: applicationKeys.documents(applicationId!) }),
  });

  const deleteMutation = useMutation({
    mutationFn: ({ documentId }: { documentId: string }) =>
      deleteDocument(applicationId!, documentId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: applicationKeys.documents(applicationId!) }),
  });

  /**
   * Fetches binary content for a document and triggers a browser file download.
   *
   * @param doc - Minimal document descriptor; only `id` and `fileName` are
   *   required so the helper works with any document shape passed by the caller.
   * @returns A promise that resolves once the download has been initiated.
   */
  async function download(doc: { id: string; fileName: string }): Promise<void> {
    await downloadDocument(applicationId!, doc.id, doc.fileName);
  }

  return { query, uploadMutation, deleteMutation, download };
}

export type { ApplicationDocument };
