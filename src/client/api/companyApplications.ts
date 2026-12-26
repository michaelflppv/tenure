/**
 * @fileoverview API client functions for company-side application and document endpoints.
 */

import { api, BASE_URL } from '../lib/apiClient';
import { getAccessToken } from '../lib/token';
import type { IncomingApplicationItem, CompanyStage } from '../models/companyApplications';
import { triggerBlobDownload } from '../utils/download';

/** Appointment as returned by company-facing appointment endpoints. */
export interface CompanyAppointment {
  id: string;
  title: string;
  startDateTime: string;
  endDateTime?: string;
  callLink?: string;
  location?: string;
  sentAt?: string;
}

/** Request body for PUT /applications/:id/appointment. */
export interface UpsertAppointmentBody {
  title: string;
  startDateTime: string;
  endDateTime?: string;
  callLink?: string;
  location?: string;
}

/**
 * Advances the company-controlled recruitment stage for an application.
 *
 * @param applicationId - Application ID.
 * @param toStage       - Target CompanyStage value.
 */
export async function advanceCompanyStage(
  applicationId: string,
  toStage: CompanyStage,
): Promise<void> {
  await api.patch(`/applications/${applicationId}/company-stage`, { toStage });
}

/**
 * Fetches the appointment (draft or sent) for a given application.
 *
 * @param applicationId - Application ID.
 * @returns Array of CompanyAppointment records.
 */
export async function fetchCompanyAppointment(
  applicationId: string,
): Promise<CompanyAppointment[]> {
  const response = await api.get<{ data: CompanyAppointment[] }>(
    `/applications/${applicationId}/appointment`,
  );
  return response.data;
}

/**
 * Creates or updates the appointment draft for a given application (auto-save).
 *
 * @param applicationId - Application ID.
 * @param body          - Appointment field values.
 * @returns Updated CompanyAppointment.
 */
export async function upsertCompanyAppointment(
  applicationId: string,
  body: UpsertAppointmentBody,
): Promise<CompanyAppointment> {
  const response = await api.put<{ data: CompanyAppointment }>(
    `/applications/${applicationId}/appointment`,
    body,
  );
  return response.data;
}

/**
 * Marks the appointment as sent, making it visible to the applicant.
 *
 * @param applicationId - Application ID.
 */
export async function sendCompanyAppointment(applicationId: string): Promise<void> {
  await api.post(`/applications/${applicationId}/appointment/send`, {});
}

/**
 * Rejects an application.
 *
 * @param applicationId - Application ID.
 */
export async function rejectApplication(applicationId: string): Promise<void> {
  await api.patch(`/applications/${applicationId}/company-stage`, { toStage: 'Rejected' });
}

/**
 * Fetches all submitted applications for a job posting owned by the authenticated company.
 *
 * @param postingId - JobPosting ID.
 * @returns Array of IncomingApplicationItem with applicant data and document metadata.
 */
export async function fetchIncomingApplications(
  postingId: string,
): Promise<IncomingApplicationItem[]> {
  const response = await api.get<{ data: IncomingApplicationItem[] }>(
    `/job-posting/${postingId}/applications`,
  );
  return response.data;
}

/**
 * Downloads a document uploaded by an applicant and triggers the browser's save dialog.
 *
 * @param postingId     - JobPosting ID (used to construct the URL).
 * @param applicationId - Application ID.
 * @param documentId    - Document ID.
 * @param fileName      - Original file name used for the download prompt.
 */
export async function downloadApplicantDocument(
  postingId: string,
  applicationId: string,
  documentId: string,
  fileName: string,
): Promise<void> {
  const token = getAccessToken();

  const response = await fetch(
    `${BASE_URL}/job-posting/${postingId}/applications/${applicationId}/documents/${documentId}`,
    {
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    },
  );

  if (!response.ok) {
    throw new Error(`Download failed: ${response.status}`);
  }

  const blob = await response.blob();
  triggerBlobDownload(blob, fileName);
}
