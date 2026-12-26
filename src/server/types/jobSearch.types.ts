/**
 * @file Domain types for AI-assisted job search query interpretation.
 *
 * JobSearchParams is produced by the job search service and consumed by job
 * posting workflows to construct MongoDB filter queries.
 */

import { ContractType, WorkArrangement } from './enums.js';

export interface JobSearchParams {
  /** Search terms extracted from the query */
  keywords: string[];
  /** City or country mentioned in the query, or null if absent. */
  location: string | null;
  /** Contract types inferred from the query. */
  contractTypes: ContractType[];
  /** Work arrangements inferred from the query. */
  workArrangements: WorkArrangement[];
  /** Minimum salary if mentioned in the query. */
  salaryMin: number | null;
  /** Maximum salary if mentioned in the query. */
  salaryMax: number | null;
}
