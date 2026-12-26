/**
 * @fileoverview Multer configuration for applicant submitted documents.
 *
 * Keeps applicant profile documents separate from image uploads and
 * application-scoped documents. Files are stored under
 * `uploads/applicant-documents` and served by the existing `/uploads` static
 * middleware.
 */

import multer from 'multer';
import { AppError } from '../types/errors.js';
import type { Request } from 'express';

/** MIME types accepted by Submitted documents. */
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
/** Maximum uploaded document size: 10 MB. */
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

/** Rejects unsupported document formats before they reach the controller. */
function fileFilter(_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback): void {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
    return;
  }

  cb(new AppError('VALIDATION_ERROR', 'Only PDF, DOC, and DOCX files are allowed', 400));
}

export const applicantDocumentUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
});
