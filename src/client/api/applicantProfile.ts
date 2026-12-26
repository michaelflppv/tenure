/**
 * @fileoverview API calls for the applicant profile feature.
 * Each function maps to one backend endpoint under /api/v1/applicants.
 */

import { api } from '../lib/apiClient';
import { getAccessToken } from '../lib/token';
import type { ApplicantProfileDocument, UpdateApplicantProfile } from '../models/applicantProfile';
import type { User } from '../models/auth';
import { type DocumentType } from '../models/application';
import { triggerBlobDownload } from '../utils/download';
import { API_BASE_URL } from '../config';

const BASE_URL = API_BASE_URL;

/** Update editable profile fields (name, phone, location). */
export const updateApplicantProfile = async (payload: UpdateApplicantProfile) => {
  const { data: updated } = await api.patch<{ data: User }>('/applicants/profile', payload);
  return updated;
};

/** Upload a document to the applicant's profile. */
export const uploadApplicantProfileDocument = async (
  file: File,
  documentType: DocumentType,
): Promise<ApplicantProfileDocument[]> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('documentType', documentType);

  const response = await fetch(`${BASE_URL}/applicants/documents`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${getAccessToken() ?? ''}` },
    body: formData,
  });

  if (!response.ok) throw new Error('Document upload failed');

  const { data } = await response.json();
  return data as ApplicantProfileDocument[];
};

/** Permanently remove a previously uploaded document by ID. */
export const deleteApplicantProfileDocument = async (documentId: string): Promise<void> => {
  await api.delete(`/applicants/documents/${documentId}`);
};

/** Download a profile document binary from the authenticated endpoint. */
export async function downloadApplicantProfileDocument(
  documentId: string,
  fileName: string,
): Promise<void> {
  const token = getAccessToken();
  const response = await fetch(`${BASE_URL}/applicants/documents/${documentId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) throw new Error(`Download failed: ${response.status}`);

  const blob = await response.blob();
  triggerBlobDownload(blob, fileName);
}
