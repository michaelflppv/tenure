/**
 * @fileoverview Express Router definition for the `/api/v1/applicants` endpoint group.
 */

import { Router, type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import {
  deleteApplicantDocumentController,
  downloadApplicantDocumentController,
  listApplicantDocumentsController,
  updateApplicantProfileController,
  uploadApplicantDocumentController,
} from '../controllers/applicantProfile.controller.js';
import {
  getDigestSettingsController,
  updateDigestSettingsController,
} from '../controllers/digestPreference.controller.js';
import { updateDigestSettingsSchema } from '../validation/digestPreference.validation.js';
import { validate, checkAuthentication, requireRole } from '../middlewares.js';
import {
  applicantDocumentParamsSchema,
  updateApplicantProfileSchema,
  uploadApplicantDocumentSchema,
} from '../validation/applicantProfile.validation.js';
import { UserRole } from '../types/enums.js';
import { AppError } from '../types/errors.js';
import { applicantDocumentUpload } from '../utils/applicantDocumentUpload.js';

export const applicantRouter = Router();

/**
 * Validates the embedded applicant document id route parameter.
 *
 * Kept local to this router because only applicant document routes need this
 * params shape today.
 */
function validateApplicantDocumentParams(req: Request, _res: Response, next: NextFunction): void {
  const result = applicantDocumentParamsSchema.safeParse(req.params);
  if (!result.success) {
    next(new AppError('VALIDATION_ERROR', 'Invalid document id', 400));
    return;
  }

  req.params = result.data;
  next();
}

/**
 * Runs applicant document multer upload and converts expected multer failures
 * into the API's standard {@link AppError} response shape.
 */
function uploadApplicantDocumentFile(req: Request, res: Response, next: NextFunction): void {
  applicantDocumentUpload.single('file')(req, res, (err: unknown) => {
    if (err instanceof AppError) {
      next(err);
      return;
    }

    if (err instanceof multer.MulterError) {
      const message =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'Document must be 10MB or smaller'
          : 'Document upload failed';
      next(new AppError('VALIDATION_ERROR', message, 400));
      return;
    }

    if (err) {
      next(err);
      return;
    }

    next();
  });
}

/**
 * PATCH /api/v1/applicants/profile — updates the authenticated applicant's profile.
 *
 * Middleware chain:
 *  1. {@link checkAuthentication} — verifies the JWT and populates `req.userId`.
 *  2. {@link requireRole}`(Applicant)` — rejects requests from non-applicant accounts.
 *  3. {@link validate}`(updateApplicantProfileSchema)` — ensures at least one valid field is present.
 *  4. {@link updateApplicantProfileController} — writes the update and returns the fresh profile.
 */
applicantRouter.patch(
  '/profile',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  validate(updateApplicantProfileSchema),
  updateApplicantProfileController,
);

/**
 * GET /api/v1/applicants/documents — lists the authenticated applicant's
 * profile-level submitted documents.
 */
applicantRouter.get(
  '/documents',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  listApplicantDocumentsController,
);

/**
 * POST /api/v1/applicants/documents — uploads a PDF/DOC/DOCX file and stores
 * its metadata on the authenticated applicant profile.
 */
applicantRouter.post(
  '/documents',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  uploadApplicantDocumentFile,
  validate(uploadApplicantDocumentSchema),
  uploadApplicantDocumentController,
);

/**
 * GET /api/v1/applicants/documents/:documentId — downloads the binary of one
 * profile document owned by the authenticated applicant.
 */
applicantRouter.get(
  '/documents/:documentId',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  validateApplicantDocumentParams,
  downloadApplicantDocumentController,
);

/**
 * DELETE /api/v1/applicants/documents/:documentId — removes one submitted
 * document owned by the authenticated applicant.
 */
applicantRouter.delete(
  '/documents/:documentId',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  validateApplicantDocumentParams,
  deleteApplicantDocumentController,
);

/**
 * GET /api/v1/applicants/me/digest-settings — returns the applicant's digest
 * enabled flag and frequency.
 */
applicantRouter.get(
  '/me/digest-settings',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  getDigestSettingsController,
);

/**
 * PATCH /api/v1/applicants/me/digest-settings — updates the applicant's digest
 * enabled flag and/or frequency.
 */
applicantRouter.patch(
  '/me/digest-settings',
  checkAuthentication,
  requireRole(UserRole.Applicant),
  validate(updateDigestSettingsSchema),
  updateDigestSettingsController,
);
