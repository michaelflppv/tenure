/**
 * @fileoverview HTTP request handlers for digest-settings endpoints.
 */

import { type Request, type Response, type NextFunction } from 'express';
import { getDigestSettings, updateDigestSettings } from '../services/digestPreference.service.js';
import type { UpdateDigestSettingsBody } from '../validation/digestPreference.validation.js';

/**
 * Handles `GET /api/v1/applicants/me/digest-settings`.
 * Returns the applicant's current digest enabled flag and frequency.
 *
 * @param req  Authenticated applicant request; `req.userId` is populated.
 * @param res  Sends `{ data: { enabled, frequency }, error: null }` (200).
 * @param next Receives PROFILE_NOT_FOUND on missing profile.
 */
export async function getDigestSettingsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await getDigestSettings(req.userId!);
    res.status(200).json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `PATCH /api/v1/applicants/me/digest-settings`.
 * Updates one or both digest setting fields on the applicant's profile.
 *
 * @param req  Authenticated applicant request; validated body contains enabled and/or frequency.
 * @param res  Sends `{ data: { enabled, frequency }, error: null }` (200).
 * @param next Receives VALIDATION_ERROR | PROFILE_NOT_FOUND.
 */
export async function updateDigestSettingsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as UpdateDigestSettingsBody;
    const patch: { enabled?: boolean; frequency?: 'daily' | 'weekly' } = {};
    if (body.enabled !== undefined) patch.enabled = body.enabled;
    if (body.frequency !== undefined) patch.frequency = body.frequency;
    const result = await updateDigestSettings(req.userId!, patch);
    res.status(200).json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}
