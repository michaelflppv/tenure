/**
 * @fileoverview Typed API functions for the Application resource.
 */

import { api, BASE_URL } from '../lib/apiClient';
import { getAccessToken } from '../lib/token';
import { triggerBlobDownload } from '../utils/download';
import type {
  Application,
  ApplicationDetail,
  ApplicationStage,
  ApplicationDocument,
  DocumentType,
  InterviewInvitation,
} from '@/models/application';
import type { AiSummary, NewsListResult } from '@/models/newsItem';

/** Fetch all applications owned by the currently authenticated applicant. */
export async function fetchUserApplications(): Promise<Application[]> {
  const response = await api.get<{ data: Application[] }>('/applications');
  return response.data;
}

/** Fetch the full detail for a single application, including normalized posting content. */
export async function fetchApplicationDetail(id: string): Promise<ApplicationDetail> {
  const response = await api.get<{ data: ApplicationDetail }>(`/applications/${id}`);
  return response.data;
}

/** Fetch company-sent interview invitations for the current applicant. */
export async function fetchInterviewInvitations(): Promise<InterviewInvitation[]> {
  const response = await api.get<{ data: InterviewInvitation[] }>(
    '/applications/interview-invitations',
  );
  return response.data;
}

/** Move an application to a new applicant stage. */
export async function updateApplicationStage(id: string, toStage: ApplicationStage): Promise<void> {
  await api.patch<{ data: null }>(`/applications/${id}/applicant-stage`, { toStage });
}

/** Persist updated private notes for an application. */
export async function updateApplicationNotes(id: string, userNotes: string): Promise<void> {
  await api.patch<{ data: null }>(`/applications/${id}/notes`, { userNotes });
}

/** Create a new application by adding a platform job posting to the board. */
export async function createApplication(
  postingId: string,
  applicantStage: ApplicationStage,
): Promise<Application> {
  const response = await api.post<{ data: Application }>('/applications', {
    jobPostingId: postingId,
    applicantStage,
  });
  return response.data;
}

/** Formally submit an application to the company. */
export async function submitApplication(applicationId: string): Promise<void> {
  await api.post<{ data: null }>(`/applications/${applicationId}/apply`, {});
}

/** Fetch document metadata for an application. */
export async function fetchDocuments(applicationId: string): Promise<ApplicationDocument[]> {
  const response = await api.get<{ data: ApplicationDocument[] }>(
    `/applications/${applicationId}/documents`,
  );
  return response.data;
}

/** Upload a file into a named document slot on an application. */
export async function uploadDocument(
  applicationId: string,
  documentType: DocumentType,
  file: File,
): Promise<ApplicationDocument> {
  const token = getAccessToken();

  const formData = new FormData();
  formData.append('file', file);
  formData.append('documentType', documentType);

  const response = await fetch(`${BASE_URL}/applications/${applicationId}/documents`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Upload failed: ${response.status}`);
  }

  const json = (await response.json()) as { data: ApplicationDocument };
  return json.data;
}

/** Download a document file and trigger the browser's save dialog. */
export async function downloadDocument(
  applicationId: string,
  documentId: string,
  fileName: string,
): Promise<void> {
  const token = getAccessToken();

  const response = await fetch(
    `${BASE_URL}/applications/${applicationId}/documents/${documentId}`,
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

/** Delete a document attached to an application. */
export async function deleteDocument(applicationId: string, documentId: string): Promise<void> {
  await api.delete<{ data: null }>(`/applications/${applicationId}/documents/${documentId}`);
}

/** Fetch the company news articles associated with an application's company. */
export async function fetchApplicationNews(applicationId: string): Promise<NewsListResult> {
  const response = await api.get<{ data: NewsListResult }>(`/applications/${applicationId}/news`);
  return response.data;
}

/** Fetch the AI-generated company news summary for an application's company. */
export async function fetchApplicationNewsSummary(applicationId: string): Promise<AiSummary> {
  const response = await api.get<{ data: AiSummary }>(
    `/applications/${applicationId}/news/summary`,
  );
  return response.data;
}

/** Hard-delete an application and its associated server-side resources. */
export async function deleteApplication(id: string): Promise<void> {
  await api.delete<{ data: null }>(`/applications/${id}`);
}
