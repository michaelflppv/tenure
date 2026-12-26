/**
 * @fileoverview Express Router definition for the `/api/v1/job-comparison` endpoint group.
 */

import { Router } from 'express';
import { checkAuthentication, requireRole, validate, attachSubscription } from '../middlewares.js';
import {
  getJobComparisonSelectionController,
  updateJobComparisonSelectionController,
} from '../controllers/jobComparison.controller.js';
import { UserRole } from '../types/enums.js';
import { updateJobComparisonSelectionSchema } from '../validation/jobComparison.validation.js';

export const jobComparisonRouter = Router();

/** GET /api/v1/job-comparison — persisted comparison application ids */
jobComparisonRouter.get(
  '/',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  getJobComparisonSelectionController,
);

/** PUT /api/v1/job-comparison — replace persisted comparison application ids, Free-tier selection-size limited */
jobComparisonRouter.put(
  '/',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  attachSubscription(),
  validate(updateJobComparisonSelectionSchema),
  updateJobComparisonSelectionController,
);
