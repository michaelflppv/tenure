/**
 * @fileoverview React Query hooks for the applicant profile feature.
 *
 * These hooks handle profile updates, document uploads, and document deletion.
 *
 * After each successful action, the cached user data is updated or refreshed
 * so the profile page shows the latest data from the backend.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  deleteApplicantProfileDocument as apiDeleteApplicantProfileDocument,
  downloadApplicantProfileDocument,
  updateApplicantProfile as apiUpdateApplicantProfile,
  uploadApplicantProfileDocument as apiUploadApplicantProfileDocument,
} from '../api/applicantProfile';
import { uploadFile } from '../api/upload';
import type { ApplicantProfileDocument } from '../models/applicantProfile';
import { applicationKeys } from '../lib/queryKeys';
import { type DocumentType } from '../models/application';

/** Updates applicant profile data. */
export const useUpdateApplicantProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: Parameters<typeof apiUpdateApplicantProfile>[0]) => {
      return apiUpdateApplicantProfile(payload);
    },
    onSuccess: updatedUser => {
      // A malformed or empty update response must never overwrite the cached
      // auth user with an undefined value.
      if (updatedUser) {
        queryClient.setQueryData(['user'], updatedUser);
      } else {
        queryClient.invalidateQueries({ queryKey: ['user'] });
      }
    },
  });
};

/**
 * Uploads a new profile picture (via the generic file uploader), persists the
 * resulting URL on the applicant profile, and refreshes the cached user data.
 */
export const useUpdateApplicantProfilePicture = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      const url = await uploadFile(file);
      return apiUpdateApplicantProfile({ profilePictureURL: url });
    },
    onSuccess: updatedUser => {
      // A malformed or empty update response must never overwrite the cached
      // auth user with an undefined value.
      if (updatedUser) {
        queryClient.setQueryData(['user'], updatedUser);
      } else {
        queryClient.invalidateQueries({ queryKey: ['user'] });
      }
    },
  });
};

/** Uploads an applicant document and refreshes the cached user data. */
export const useUploadApplicantProfileDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ file, documentType }: { file: File; documentType: DocumentType }) => {
      return apiUploadApplicantProfileDocument(file, documentType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: applicationKeys.all });
    },
  });
};

/** Delete a document by ID and refreshes the cached user data. */
export const useDeleteApplicantProfileDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (documentId: Parameters<typeof apiDeleteApplicantProfileDocument>[0]) => {
      return apiDeleteApplicantProfileDocument(documentId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};

/** Returns a download helper that fetches a profile document binary from the authenticated endpoint. */
export function useDownloadApplicantProfileDocument() {
  return async function download(doc: ApplicantProfileDocument): Promise<void> {
    await downloadApplicantProfileDocument(doc.id, doc.fileName);
  };
}
