/**
 * @fileoverview Express Router for the health check endpoint.
 *
 * @module routes/health
 */

import { Router, type Request, type Response } from 'express';

export const healthRouter = Router();

/**
 * Responds with HTTP 200 and a fixed status payload to confirm server liveness.
 *
 * @route  GET /api/v1/health
 * @access Public
 */
healthRouter.get('/', (_req: Request, res: Response) => {
  res.status(200).json({ data: { status: 'ok' }, error: null });
});
