/**
 * @fileoverview Zod validation schema for the `GET /api/v1/postings` query parameters.
 */

import { z } from 'zod';
import { ContractType, WorkArrangement } from '../types/enums.js';

/** Query-param schema for GET /api/v1/postings. */
export const listPostingsSchema = z.object({
  /** Free-text search applied to the posting title (case-insensitive). */
  query: z.string().optional(),
  /** Case-insensitive substring filter on the posting location field. */
  location: z.string().optional(),
  /** Exact ContractType enum match. */
  contractType: z.enum(ContractType).optional(),
  /** Exact WorkArrangement enum match. */
  workArrangement: z.enum(WorkArrangement).optional(),
  /** Lower bound for salary filter. */
  salaryMin: z.coerce.number().min(0).optional(),
  /** Upper bound for salary filter. */
  salaryMax: z.coerce.number().min(0).optional(),
});

export type ListPostingsQuery = z.infer<typeof listPostingsSchema>;
