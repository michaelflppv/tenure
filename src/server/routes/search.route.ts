/**
 * @fileoverview Express Router definition for the `/api/v1/search` endpoint group.
 */

import { Router } from 'express';
import { interpretQuery } from '../controllers/search.controller.js';
import { checkAuthentication, requireRole, validate } from '../middlewares.js';
import { interpretQuerySchema } from '../validation/search.validation.js';
import { UserRole } from '../types/enums.js';

const searchRouter = Router();

/** POST /api/v1/search/interpret — Applicant only, interprets a natural language job search query */
searchRouter.post(
  '/interpret',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  validate(interpretQuerySchema),
  interpretQuery,
);

export default searchRouter;
