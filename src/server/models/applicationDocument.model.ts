/**
 * @fileoverview Mongoose schema and model for the ApplicationDocument document.
 *
 * Records an applicant-uploaded file attached to a specific {@link Application}.
 * Each Application may hold at most one document per {@link DocumentType}. The
 * binary file content is stored directly in MongoDB as a Buffer field.
 */

import mongoose, { type Document, Schema } from 'mongoose';
import { DocumentType } from '../types/enums.js';

/**
 * TypeScript interface for a persisted ApplicationDocument document.
 */
export interface IApplicationDocument extends Document {
  /** Reference to the {@link Application} this file is attached to. */
  applicationId: mongoose.Types.ObjectId;
  /** Semantic category of the document. Enforces one-per-type per application. */
  documentType: DocumentType;
  /** Original file name as provided by the applicant at upload time. */
  fileName: string;
  /** MIME type of the uploaded file (e.g. 'application/pdf'). */
  mimeType: string;
  /** Raw file bytes stored in MongoDB. Excluded from list queries via projection. */
  fileData: Buffer;
  /** File size in bytes; stored alongside binary data so list views can display it without loading fileData. */
  fileSize: number;
  /** Timestamp of the most recent upload or replacement for this document slot. */
  uploadedAt: Date;
}

const ApplicationDocumentSchema = new Schema<IApplicationDocument>(
  {
    applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true },
    documentType: { type: String, enum: Object.values(DocumentType), required: true },
    fileName: { type: String, required: true, trim: true },
    mimeType: { type: String, required: true },
    fileData: { type: Buffer, required: true },
    fileSize: { type: Number, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

// Unique per application: one document slot per type.
ApplicationDocumentSchema.index({ applicationId: 1, documentType: 1 }, { unique: true });
// Supports listing all documents for an application by type without loading binary data.
ApplicationDocumentSchema.index({ applicationId: 1 });

export const ApplicationDocument = mongoose.model<IApplicationDocument>(
  'ApplicationDocument',
  ApplicationDocumentSchema,
);
