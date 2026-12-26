/**
 * @fileoverview Express Router definition for the `/api/v1/job-posting` endpoint group.
 */

import { Router } from 'express';
import {
  createJobPostingController,
  getJobPostingController,
  updateJobPostingController,
  deleteJobPostingController,
  getIncomingApplicationsController,
  downloadApplicantDocumentController,
  parseJobPostingController,
} from '../controllers/jobPosting.controller.js';
import multer from 'multer';
import {
  validate,
  checkAuthentication,
  optionalAuthentication,
  requireRole,
  createJobPostingSchema,
  updateJobPostingSchema,
} from '../middlewares.js';
import { UserRole } from '../types/enums.js';

export const jobPostingRouter = Router();

/** POST /api/v1/job-posting — protected, creates a new job posting */
jobPostingRouter.post(
  '/',
  checkAuthentication,
  requireRole(UserRole.Company),
  validate(createJobPostingSchema),
  createJobPostingController,
);

/** GET /api/v1/job-posting/:id — public, optional auth for ownership-aware access */
jobPostingRouter.get('/:id', optionalAuthentication, getJobPostingController);

/** PUT /api/v1/job-posting/:id — protected, updates the company's own posting */
jobPostingRouter.put(
  '/:id',
  checkAuthentication,
  requireRole(UserRole.Company),
  validate(updateJobPostingSchema),
  updateJobPostingController,
);

/** DELETE /api/v1/job-posting/:id — protected, deletes the company's own posting */
jobPostingRouter.delete(
  '/:id',
  checkAuthentication,
  requireRole(UserRole.Company),
  deleteJobPostingController,
);

/** GET /api/v1/job-posting/:id/applications — protected, lists submitted applications for a posting */
jobPostingRouter.get(
  '/:id/applications',
  checkAuthentication,
  requireRole(UserRole.Company),
  getIncomingApplicationsController,
);

/** GET /api/v1/job-posting/:id/applications/:applicationId/documents/:documentId — protected, streams a document for the company */
jobPostingRouter.get(
  '/:id/applications/:applicationId/documents/:documentId',
  checkAuthentication,
  requireRole(UserRole.Company),
  downloadApplicantDocumentController,
);

const upload = multer({ storage: multer.memoryStorage() });

/** POST /api/v1/job-posting/parse — protected, parses a PDF job posting */
jobPostingRouter.post(
  '/parse',
  checkAuthentication,
  requireRole(UserRole.Company),
  upload.single('file'),
  parseJobPostingController,
);

