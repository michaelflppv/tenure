/**
 * @fileoverview HTTP handlers for location endpoints.
 */

import { type Request, type Response, type NextFunction } from 'express';
import { autocompleteLocations } from '../services/location.service.js';
import type { LocationAutocompleteQuery } from '../validation/location.validation.js';

/** Handles `GET /api/v1/locations/autocomplete`. */
export async function autocompleteLocationsController(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = res.locals.validatedQuery as LocationAutocompleteQuery;
    const locations = await autocompleteLocations(query.query, query.limit);
    res.status(200).json({ data: locations, error: null });
  } catch (err) {
    next(err);
  }
}
