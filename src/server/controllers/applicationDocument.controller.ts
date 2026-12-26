/**
 * @fileoverview HTTP request handlers for application document management.
 */

import { type Request, type Response, type NextFunction } from 'express';
import {
  getDocuments,
  uploadDocument,
  getDocumentFile,
  deleteDocument,
} from '../services/applicationDocument.service.js';
import { AppError } from '../types/errors.js';
import { requireObjectIdParam } from '../utils/db.js';
import type { UploadDocumentBody } from '../validation/applications.validation.js';

/**
 * Handles `GET /api/v1/applications/:id/documents`. Lists document
 * metadata for all uploaded files on an application.
 *
 * @param req  Authenticated request with `id` in params.
 * @param res  Sends `{ data: DocumentMeta[], error: null }` (200).
 * @param next Receives VALIDATION_ERROR (400) or APPLICATION_NOT_FOUND (404).
 */
export async function getDocumentsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const applicationId = requireObjectIdParam(req.params.id, 'id');
  try {
    const documents = await getDocuments(applicationId, req.userId!);
    res.status(200).json({ data: documents, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `POST /api/v1/applications/:id/documents`. Uploads a file and stores
 * it under the given documentType slot. The document is replaced if a document
 * of the same type already exists.
 *
 * @param req  Authenticated request with `id` in params, req.file from multer,
 *             and UploadDocumentBody in req.body.
 * @param res  Sends `{ data: DocumentMeta, error: null }` (201).
 * @param next Receives VALIDATION_ERROR (400) or APPLICATION_NOT_FOUND (404).
 */
export async function uploadDocumentController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (!req.file) {
    next(new AppError('VALIDATION_ERROR', 'A file must be attached to the request', 400));
    return;
  }
  const applicationId = requireObjectIdParam(req.params.id, 'id');
  try {
    const { documentType } = req.body as UploadDocumentBody;
    const document = await uploadDocument(applicationId, req.userId!, documentType, req.file);
    res.status(201).json({ data: document, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/applications/:id/documents/:documentId`. Streams
 * the raw file bytes back to the client with Content-Type and
 * Content-Disposition headers.
 *
 * @param req  Authenticated request with `id` and `documentId` in params.
 * @param res  Sends the file binary with attachment headers.
 * @param next Receives VALIDATION_ERROR (400) or DOCUMENT_NOT_FOUND (404).
 */
export async function getDocumentFileController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  requireObjectIdParam(req.params.id, 'id');
  const documentId = requireObjectIdParam(req.params.documentId, 'documentId');
  try {
    const file = await getDocumentFile(documentId, req.userId!);
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(file.fileName)}"`,
    );
    res.send(file.buffer);
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `DELETE /api/v1/applications/:id/documents/:documentId`.
 * Permanently removes a document record and its stored binary data.
 *
 * @param req  Authenticated request with `id` and `documentId` in params.
 * @param res  Sends `{ data: null, error: null }` (200) on success.
 * @param next Receives VALIDATION_ERROR (400) or DOCUMENT_NOT_FOUND (404).
 */
export async function deleteDocumentController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  requireObjectIdParam(req.params.id, 'id');
  const documentId = requireObjectIdParam(req.params.documentId, 'documentId');
  try {
    await deleteDocument(documentId, req.userId!);
    res.status(200).json({ data: null, error: null });
  } catch (err) {
    next(err);
  }
}
