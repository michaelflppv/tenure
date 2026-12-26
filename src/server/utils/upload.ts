/**
 * @fileoverview Multer configuration for handling image file uploads.
 *
 * Files are held in memory during the multipart parse and never written to
 * disk. The route handler is responsible for persisting `req.file.buffer`
 * to MongoDB via the `UploadedImage` model.
 *
 * Only JPEG, PNG, and WebP images are accepted; files exceeding 5 MB are
 * rejected before reaching the route handler.
 */

import multer from 'multer';
import { AppError } from '../types/errors.js';
import type { Request } from 'express';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function fileFilter(
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
): void {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('VALIDATION_ERROR', 'Only JPEG, PNG, and WebP images are allowed', 400));
  }
}

export const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
});
