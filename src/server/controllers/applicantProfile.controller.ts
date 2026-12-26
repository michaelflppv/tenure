/**
 * @fileoverview HTTP request handlers for the `/api/v1/applicants` endpoint group.
 */

import { type Request, type Response, type NextFunction } from 'express';
import {
  addApplicantDocument,
  deleteApplicantDocument,
  getApplicantDocumentFile,
  listApplicantDocuments,
  updateApplicantProfile,
} from '../services/applicantProfile.service.js';
import { syncProfileDocuments } from '../services/applicationDocument.service.js';
import { AppError } from '../types/errors.js';
import { DocumentType } from '../types/enums.js';

/**
 * Handles `PATCH /api/v1/applicants/profile`.
 *
 * Updates applicant's profile with the supplied fields.
 * Protected by {@link checkAuthentication} and {@link requireRole},
 * which guarantee that `req.userId` is populated and belongs to an Applicant account.
 *
 * @param req   Request enriched by {@link checkAuthentication}; body contains
 *              partial {@link IApplicantProfile} fields to update.
 * @param res   Sends HTTP 200 with `{ data: updatedProfile, error: null }`.
 * @param next  Receives any unexpected errors.
 */
export async function updateApplicantProfileController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const updated = await updateApplicantProfile(req.userId!, req.body);
    res.status(200).json({ data: updated, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/applicants/documents`.
 *
 * Returns all submitted documents for the authenticated applicant.
 * These files are not scoped to any single application.
 */
export async function listApplicantDocumentsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const documents = await listApplicantDocuments(req.userId!);
    res.status(200).json({ data: documents, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `POST /api/v1/applicants/documents`.
 *
 * Expects a multipart `file` field, then stores the uploaded file metadata.
 */
export async function uploadApplicantDocumentController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.file) {
      throw new AppError('VALIDATION_ERROR', 'No file uploaded', 400);
    }

    const documentType = req.body.documentType as DocumentType;
    const documents = await addApplicantDocument(req.userId!, req.file, documentType);
    syncProfileDocuments(req.userId!).catch(() => undefined);
    res.status(201).json({ data: documents, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/applicants/documents/:documentId`.
 *
 * Streams the raw binary of an applicant profile document to the client.
 */
export async function downloadApplicantDocumentController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const documentId = req.params.documentId;
    if (typeof documentId !== 'string') {
      throw new AppError('VALIDATION_ERROR', 'Invalid document id', 400);
    }
    const { buffer, mimeType, fileName } = await getApplicantDocumentFile(req.userId!, documentId);
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.send(buffer);
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `DELETE /api/v1/applicants/documents/:documentId`.
 *
 * Deletes one applicant profile document and returns the updated document list.
 */
export async function deleteApplicantDocumentController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const documentId = req.params.documentId;
    if (typeof documentId !== 'string') {
      throw new AppError('VALIDATION_ERROR', 'Invalid document id', 400);
    }

    const documents = await deleteApplicantDocument(req.userId!, documentId);
    res.status(200).json({ data: documents, error: null });
  } catch (err) {
    next(err);
  }
}
