/**
 * @fileoverview HTTP request handler for the `GET /api/v1/postings` endpoint.
 */

import { type Request, type Response, type NextFunction } from 'express';
import { listPostings } from '../services/jobListings.js';
import type { ListPostingsQuery } from '../validation/jobListings.validation.js';

/** Handles GET /api/v1/postings. */
export async function listPostingsController(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const q = (res.locals.validatedQuery ?? {}) as ListPostingsQuery;
    const filters: Parameters<typeof listPostings>[0] = {};
    if (q.query !== undefined) filters.query = q.query;
    if (q.location !== undefined) filters.location = q.location;
    if (q.contractType !== undefined) filters.contractType = q.contractType;
    if (q.workArrangement !== undefined) filters.workArrangement = q.workArrangement;
    if (q.salaryMin !== undefined) filters.salaryMin = q.salaryMin;
    if (q.salaryMax !== undefined) filters.salaryMax = q.salaryMax;
    const postings = await listPostings(filters);
    res.status(200).json({ data: postings, error: null });
  } catch (err) {
    next(err);
  }
}
