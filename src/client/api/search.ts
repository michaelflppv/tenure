/**
 * @fileoverview Typed API function for the NLP job search interpretation endpoint.
 */

import { api } from '../lib/apiClient';
import type { ContractType, WorkArrangement } from '@/models/jobPosting';

/** Structured search parameters returned by the NLP interpretation endpoint. */
export interface JobSearchParams {
  /** Keywords extracted from the query, suitable for title/description matching. */
  keywords: string[];
  /** City or country mentioned in the query, or null if absent. */
  location: string | null;
  /** Contract types inferred from the query. */
  contractTypes: ContractType[];
  /** Work arrangements inferred from the query. */
  workArrangements: WorkArrangement[];
  /** Minimum salary if mentioned, or null. */
  salaryMin: number | null;
  /** Maximum salary if mentioned, or null. */
  salaryMax: number | null;
}

/** Sends a raw search string to the Backend NLP interpretation endpoint. */
export async function interpretQuery(query: string): Promise<JobSearchParams> {
  const response = await api.post<{ data: JobSearchParams }>('/search/interpret', { query });
  return response.data;
}
