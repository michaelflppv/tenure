/**
 * @fileoverview Mongoose schema and model for the UploadedImage document.
 */

import mongoose, { type Document, Schema } from 'mongoose';

/**
 * TypeScript interface for a persisted UploadedImage document.
 */
export interface IUploadedImage extends Document {
  /** MIME type of the image (e.g. 'image/jpeg'). Used to set Content-Type on retrieval. */
  mimeType: string;
  /** Raw image bytes stored in MongoDB. */
  fileData: Buffer;
  /** Timestamp when the image was first uploaded. */
  uploadedAt: Date;
}

const UploadedImageSchema = new Schema<IUploadedImage>(
  {
    mimeType: { type: String, required: true },
    fileData: { type: Buffer, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

export const UploadedImage = mongoose.model<IUploadedImage>('UploadedImage', UploadedImageSchema);
