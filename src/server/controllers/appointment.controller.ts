/**
 * @fileoverview HTTP request handlers for company-side appointment endpoints on
 * '/api/v1/applications/:id/appointment'.
 */

import { type Request, type Response, type NextFunction } from 'express';
import {
  getCompanyAppointment,
  upsertAppointment,
  sendAppointment,
} from '../services/appointment.service.js';
import { requireObjectIdParam } from '../utils/db.js';
import type { UpsertAppointmentBody } from '../validation/appointment.validation.js';

/**
 * Handles `GET /api/v1/applications/:id/appointment`.
 * Returns the draft or sent appointment for the given application.
 *
 * @param req  Authenticated Company request with `id` param.
 * @param res  Sends `{ data: AppointmentItem | null, error: null }` (200).
 * @param next Receives FORBIDDEN (403) or APPLICATION_NOT_FOUND (404).
 */
export async function getAppointmentController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const applicationId = requireObjectIdParam(req.params.id, 'id');
  try {
    const appointment = await getCompanyAppointment(applicationId, req.userId!);
    res.status(200).json({ data: appointment, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `PUT /api/v1/applications/:id/appointment`.
 * Creates or updates the appointment draft (auto-save).
 *
 * @param req  Authenticated Company request with validated body.
 * @param res  Sends `{ data: AppointmentItem, error: null }` (200).
 * @param next Receives FORBIDDEN (403) or APPLICATION_NOT_FOUND (404).
 */
export async function upsertAppointmentController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const applicationId = requireObjectIdParam(req.params.id, 'id');
  try {
    const appointment = await upsertAppointment(
      applicationId,
      req.userId!,
      req.body as UpsertAppointmentBody,
    );
    res.status(200).json({ data: appointment, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `POST /api/v1/applications/:id/appointment/send`.
 * Marks the existing appointment draft as sent, making it visible to the applicant.
 *
 * @param req  Authenticated Company request with `id` param.
 * @param res  Sends `{ data: null, error: null }` (200).
 * @param next Receives FORBIDDEN (403), APPLICATION_NOT_FOUND (404), or
 *             APPOINTMENT_NOT_FOUND (404), or VALIDATION_ERROR (400) if already sent.
 */
export async function sendAppointmentController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const applicationId = requireObjectIdParam(req.params.id, 'id');
  try {
    await sendAppointment(applicationId, req.userId!);
    res.status(200).json({ data: null, error: null });
  } catch (err) {
    next(err);
  }
}
