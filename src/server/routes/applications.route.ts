/**
 * @fileoverview Express Router definition for the `/api/v1/applications` endpoint group.
 */

import { Router } from 'express';
import {
  checkAuthentication,
  requireRole,
  validate,
  multerSingle,
  requirePremium,
  attachSubscription,
} from '../middlewares.js';
import { UserRole } from '../types/enums.js';
import {
  createApplicationSchema,
  updateApplicantStageSchema,
  updateCompanyStageSchema,
  updateNotesSchema,
  uploadDocumentSchema,
} from '../validation/applications.validation.js';
import { upsertAppointmentSchema } from '../validation/appointment.validation.js';
import {
  getApplicationsController,
  getInterviewInvitationsController,
  getApplicationByIdController,
  createApplicationController,
  patchApplicantStageController,
  patchCompanyStageController,
  updateApplicationNotesController,
  submitApplicationController,
  deleteApplicationController,
  getApplicationNewsController,
  getApplicationNewsSummaryController,
} from '../controllers/applications.controller.js';
import {
  getDocumentsController,
  uploadDocumentController,
  getDocumentFileController,
  deleteDocumentController,
} from '../controllers/applicationDocument.controller.js';
import {
  getAppointmentController,
  upsertAppointmentController,
  sendAppointmentController,
} from '../controllers/appointment.controller.js';
import { sendApplicationMessageController } from '../controllers/applicationMessage.controller.js';
import { sendApplicationMessageSchema } from '../validation/applicationMessage.validation.js';

const applicationsRouter = Router();

// Application CRUD

/** GET /api/v1/applications — list all applications for the authenticated applicant */
applicationsRouter.get(
  '/',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  getApplicationsController,
);

/** POST /api/v1/applications — add a platform posting to the applicant's board */
applicationsRouter.post(
  '/',
  validate(createApplicationSchema),
  checkAuthentication,
  requireRole(UserRole.Applicant),
  createApplicationController,
);

/** GET /api/v1/applications/interview-invitations — applicant interview invites */
applicationsRouter.get(
  '/interview-invitations',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  getInterviewInvitationsController,
);

/** GET /api/v1/applications/:id — full detail for one application */
applicationsRouter.get(
  '/:id',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  getApplicationByIdController,
);

/** PATCH /api/v1/applications/:id/applicant-stage — drag a card to a new column */
applicationsRouter.patch(
  '/:id/applicant-stage',
  validate(updateApplicantStageSchema),
  checkAuthentication,
  requireRole(UserRole.Applicant),
  patchApplicantStageController,
);

/** PATCH /api/v1/applications/:id/company-stage — company sets its recruitment status */
applicationsRouter.patch(
  '/:id/company-stage',
  validate(updateCompanyStageSchema),
  checkAuthentication,
  requireRole(UserRole.Company),
  patchCompanyStageController,
);

/** PATCH /api/v1/applications/:id/notes — autosave free-text notes */
applicationsRouter.patch(
  '/:id/notes',
  validate(updateNotesSchema),
  checkAuthentication,
  requireRole(UserRole.Applicant),
  updateApplicationNotesController,
);

/** POST /api/v1/applications/:id/apply — formally submit to the company */
applicationsRouter.post(
  '/:id/apply',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  submitApplicationController,
);

/** DELETE /api/v1/applications/:id — remove card and cascade documents */
applicationsRouter.delete(
  '/:id',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  deleteApplicationController,
);

// Document management

/** GET /api/v1/applications/:id/documents — list document metadata (no binary) */
applicationsRouter.get(
  '/:id/documents',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  getDocumentsController,
);

/**
 * POST /api/v1/applications/:id/documents — upload or replace a document slot.
 * Auth runs before multer to avoid parsing large binaries from unauthenticated requests.
 */
applicationsRouter.post(
  '/:id/documents',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  multerSingle('file'),
  validate(uploadDocumentSchema),
  uploadDocumentController,
);

/** GET /api/v1/applications/:id/documents/:documentId — download raw file bytes */
applicationsRouter.get(
  '/:id/documents/:documentId',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  getDocumentFileController,
);

/** DELETE /api/v1/applications/:id/documents/:documentId — remove one document slot */
applicationsRouter.delete(
  '/:id/documents/:documentId',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  deleteDocumentController,
);

// Appointment (company-scoped)

/** GET /api/v1/applications/:id/appointment — retrieve draft or sent appointment */
applicationsRouter.get(
  '/:id/appointment',
  checkAuthentication,
  requireRole(UserRole.Company),
  getAppointmentController,
);

/** PUT /api/v1/applications/:id/appointment — create or update appointment draft (auto-save) */
applicationsRouter.put(
  '/:id/appointment',
  validate(upsertAppointmentSchema),
  checkAuthentication,
  requireRole(UserRole.Company),
  upsertAppointmentController,
);

/** POST /api/v1/applications/:id/appointment/send — mark appointment as sent to applicant */
applicationsRouter.post(
  '/:id/appointment/send',
  checkAuthentication,
  requireRole(UserRole.Company),
  sendAppointmentController,
);

// Email messaging

/** POST /api/v1/applications/:id/message/send — send a platform message to the other party */
applicationsRouter.post(
  '/:id/message/send',
  validate(sendApplicationMessageSchema),
  checkAuthentication,
  sendApplicationMessageController,
);

// News

/** GET /api/v1/applications/:applicationId/news — company news articles, Free-tier count limited */
applicationsRouter.get(
  '/:applicationId/news',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  attachSubscription(),
  getApplicationNewsController,
);

/** GET /api/v1/applications/:applicationId/news/summary — company news summary, Premium-only */
applicationsRouter.get(
  '/:applicationId/news/summary',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  requirePremium(),
  getApplicationNewsSummaryController,
);

export default applicationsRouter;
