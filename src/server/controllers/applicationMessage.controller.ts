/**
 * @fileoverview HTTP controller for the application message endpoint.
 */

import { type Request, type Response, type NextFunction } from 'express';
import { requireObjectIdParam } from '../utils/db.js';
import { sendApplicationMessage } from '../services/applicationMessage.service.js';
import type { SendApplicationMessageBody } from '../validation/applicationMessage.validation.js';
import { UserRole } from '../types/enums.js';

/**
 * POST /api/v1/applications/:id/message/send. Sends a platform message from the authenticated user
 * to the other party in the application.
 *
 * @param req  Authenticated request; req.userId and req.userRole are injected by checkAuthentication.
 * @param res  Responds with `{ data: { sent: true }, error: null }` on success.
 * @param next Receives APPLICATION_NOT_FOUND (404), FORBIDDEN (403), or EXTERNAL_API_ERROR (502).
 */
export async function sendApplicationMessageController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const applicationId = requireObjectIdParam(req.params.id, 'id');
  console.log('[messageController] received', { applicationId, role: req.userRole });

  try {
    await sendApplicationMessage(
      applicationId,
      req.userId!,
      req.userRole! as UserRole,
      req.body as SendApplicationMessageBody,
    );

    res.status(200).json({ data: { sent: true }, error: null });
  } catch (err) {
    next(err);
  }
}
