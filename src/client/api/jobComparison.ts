/**
 * @fileoverview API client functions for the job comparison feature.
 *
 * Handles fetching and persisting the applicant's selected applications
 * on the job comparison page.
 */

import { api } from '../lib/apiClient';

export interface JobComparisonSelection {
  applicationIds: string[];
}

/** Fetch the persisted role selection for the current applicant. */
export async function fetchJobComparisonSelection(): Promise<JobComparisonSelection> {
  // GET the saved selection for the current applicant.
  const response = await api.get<{ data: JobComparisonSelection }>('/job-comparison');
  return response.data;
}

/** Replace the persisted role selection for the current applicant. */
export async function updateJobComparisonSelection(
  applicationIds: string[],
): Promise<JobComparisonSelection> {
  // PUT replaces the entire selection with the given application IDs.
  const response = await api.put<{ data: JobComparisonSelection }>('/job-comparison', {
    applicationIds,
  });
  return response.data;
}
