/**
 * @fileoverview HTTP request handler for the `/api/v1/search` endpoint group.
 */

import { type Request, type Response, type NextFunction } from 'express';
import { interpretJobSearchQuery } from '../services/jobSearch.service.js';

/**
 * Handles `POST /api/v1/search/interpret`.
 *
 * Reads the validated `query` string from `req.body`, passes it to the job
 * search interpretation service, and returns the structured search parameters.
 *
 * @param req   Request whose body has been validated against `interpretQuerySchema`
 *              by the `validate()` middleware.
 * @param res   Sends HTTP 200 with `{ data: JobSearchParams, error: null }`.
 * @param next  Receives any error propagated from the job search service,
 *              including `AppError(502)` on Groq or parse failures.
 */
export async function interpretQuery(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await interpretJobSearchQuery(req.body.query as string);
    res.status(200).json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}
