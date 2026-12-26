/**
 * @fileoverview Express Router definition for the `/api/v1/upload` endpoint group.
 *
 * Provides a single authenticated endpoint for uploading image files.
 * Uploaded files are stored in MongoDB and served by ID.
 */

import { Router, type Request, type Response, type NextFunction } from 'express';
import mongoose from 'mongoose';
import { checkAuthentication } from '../middlewares.js';
import { upload } from '../utils/upload.js';
import { UploadedImage } from '../models/index.js';
import { config } from '../config.js';

export const uploadRouter = Router();

/**
 * POST /api/v1/upload — protected, uploads a single image file.
 *
 * Accepts `multipart/form-data` with a single `file` field.
 * Returns the publicly accessible URL of the saved file.
 */
uploadRouter.post(
  '/',
  checkAuthentication,
  upload.single('file'),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.file) {
        res
          .status(400)
          .json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'No file uploaded' } });
        return;
      }
      const image = await UploadedImage.create({
        mimeType: req.file.mimetype,
        fileData: req.file.buffer,
      });
      const url = `${config.appUrl}/api/v1/upload/${image._id}`;
      res.status(201).json({ data: { url }, error: null });
    } catch (err) {
      next(err);
    }
  },
);

/** GET /api/v1/upload/:imageId — public, serves a stored image by its MongoDB ID. */
uploadRouter.get(
  '/:imageId',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { imageId } = req.params;
      if (!mongoose.isValidObjectId(imageId)) {
        res
          .status(404)
          .json({ data: null, error: { code: 'NOT_FOUND', message: 'Image not found' } });
        return;
      }
      const image = await UploadedImage.findById(imageId);
      if (!image) {
        res
          .status(404)
          .json({ data: null, error: { code: 'NOT_FOUND', message: 'Image not found' } });
        return;
      }
      res.setHeader('Content-Type', image.mimeType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(image.fileData);
    } catch (err) {
      next(err);
    }
  },
);
