/**
 * @fileoverview Business logic for application document management.
 */

import { Types } from 'mongoose';
import { Application, ApplicationDocument, ApplicantProfile } from '../models/index.js';
import { DocumentType } from '../types/enums.js';
import { AppError } from '../types/errors.js';
import { parseObjectId } from '../utils/db.js';
import { assertApplicationOwnership, assertCompanyOwnsApplication } from '../utils/application.js';

/** Document metadata shape returned by list and upload endpoints (no binary data). */
export interface DocumentMeta {
  id: string;
  applicationId: string;
  documentType: DocumentType;
  fileName: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: Date;
}

/**
 * Returns metadata for all documents attached to an application.
 *
 * @param applicationId - Application ObjectId string.
 * @param userId        - Authenticated user's ObjectId string.
 * @returns Array of DocumentMeta objects ordered by documentType (no binary content).
 */
export async function getDocuments(applicationId: string, userId: string): Promise<DocumentMeta[]> {
  const appOid = parseObjectId(applicationId, 'applicationId');
  const userOid = parseObjectId(userId, 'userId');

  await assertApplicationOwnership(appOid, userOid);

  const docs = await ApplicationDocument.find({ applicationId: appOid })
    .select('-fileData')
    .sort({ documentType: 1 })
    .lean()
    .exec();

  return docs.map((d) => ({
    id: d._id.toString(),
    applicationId: d.applicationId.toString(),
    documentType: d.documentType,
    fileName: d.fileName,
    mimeType: d.mimeType,
    fileSize: d.fileSize,
    uploadedAt: d.uploadedAt,
  }));
}

/**
 * Stores an uploaded file as a new ApplicationDocument record, or replaces the
 * existing record for this documentType if one already exists.
 *
 * @param applicationId - Application ObjectId string.
 * @param userId        - Authenticated user's ObjectId string.
 * @param documentType  - Semantic category of the document (CV, CoverLetter, etc.).
 * @param file          - Multer file object from memoryStorage; contains buffer and metadata.
 * @returns DocumentMeta for the created or updated record.
 */
export async function uploadDocument(
  applicationId: string,
  userId: string,
  documentType: DocumentType,
  file: Express.Multer.File,
): Promise<DocumentMeta> {
  const appOid = parseObjectId(applicationId, 'applicationId');
  const userOid = parseObjectId(userId, 'userId');

  await assertApplicationOwnership(appOid, userOid);

  const doc = await ApplicationDocument.findOneAndUpdate(
    { applicationId: appOid, documentType },
    {
      $set: {
        fileName: file.originalname,
        mimeType: file.mimetype,
        fileData: file.buffer,
        fileSize: file.size,
        uploadedAt: new Date(),
      },
    },
    { upsert: true, returnDocument: 'after' },
  ).exec();
  if (!doc) {
    throw new AppError('INTERNAL_ERROR', 'Uploaded document could not be persisted', 500);
  }

  return {
    id: doc._id.toString(),
    applicationId: doc.applicationId.toString(),
    documentType: doc.documentType,
    fileName: doc.fileName,
    mimeType: doc.mimeType,
    fileSize: doc.fileSize,
    uploadedAt: doc.uploadedAt,
  };
}

/**
 * Retrieves the raw bytes and metadata of a stored document file.
 *
 * @param documentId - ApplicationDocument ObjectId string.
 * @param userId     - Authenticated user's ObjectId string.
 * @returns Object containing the binary buffer, MIME type, and original file name.
 * @throws {AppError} `DOCUMENT_NOT_FOUND` (404) when document does not exist or not owned.
 */
export async function getDocumentFile(
  documentId: string,
  userId: string,
): Promise<{ buffer: Buffer; mimeType: string; fileName: string }> {
  const docOid = parseObjectId(documentId, 'documentId');
  const userOid = parseObjectId(userId, 'userId');

  const doc = await ApplicationDocument.findById(docOid).exec();
  if (!doc) {
    throw new AppError('DOCUMENT_NOT_FOUND', 'Document not found', 404);
  }

  await assertApplicationOwnership(doc.applicationId as Types.ObjectId, userOid);

  return {
    buffer: doc.fileData,
    mimeType: doc.mimeType,
    fileName: doc.fileName,
  };
}

/**
 * Retrieves the raw bytes and metadata of a document on behalf of a company user.
 * Validates that the document belongs to an application for a posting owned by this company.
 *
 * @param documentId    - ApplicationDocument ObjectId string.
 * @param applicationId - Application ObjectId string (cross-check against document).
 * @param companyUserId - Authenticated company user's ObjectId string (posting ownership check).
 * @returns Object containing the binary buffer, MIME type, and original file name.
 * @throws {AppError} `DOCUMENT_NOT_FOUND` (404) when the document does not exist or applicationId mismatches.
 * @throws {AppError} `APPLICATION_NOT_FOUND` (404) when the application does not exist.
 * @throws {AppError} `FORBIDDEN` (403) when the posting is not owned by this company.
 */
export async function getDocumentFileForCompany(
  documentId: string,
  applicationId: string,
  companyUserId: string,
): Promise<{ buffer: Buffer; mimeType: string; fileName: string }> {
  const docOid = parseObjectId(documentId, 'documentId');
  const appOid = parseObjectId(applicationId, 'applicationId');
  const companyOid = parseObjectId(companyUserId, 'companyUserId');

  const doc = await ApplicationDocument.findById(docOid).exec();
  if (!doc || !(doc.applicationId as Types.ObjectId).equals(appOid)) {
    throw new AppError('DOCUMENT_NOT_FOUND', 'Document not found', 404);
  }

  await assertCompanyOwnsApplication(appOid, companyOid);

  return { buffer: doc.fileData, mimeType: doc.mimeType, fileName: doc.fileName };
}

/**
 * Copies applicant profile documents into application document slots that are currently empty.
 *
 * @param userId        - Authenticated user's ObjectId string.
 * @param applicationId - Optional. When supplied, syncs only that application; when omitted,
 *                        syncs all applications owned by the user.
 */
export async function syncProfileDocuments(userId: string, applicationId?: string): Promise<void> {
  const userOid = parseObjectId(userId, 'userId');

  const profile = await ApplicantProfile.findOne({ userId: userOid })
    .select('documents')
    .lean()
    .exec();
  if (!profile?.documents?.length) return;

  const applications = applicationId
    ? [{ _id: parseObjectId(applicationId, 'applicationId') }]
    : await Application.find({ userId: userOid }).select('_id').lean().exec();

  if (!applications.length) return;

  await Promise.all(
    applications.map(async (app) => {
      const existingDocs = await ApplicationDocument.find({ applicationId: app._id })
        .select('documentType')
        .lean()
        .exec();

      const existingTypes = new Set(existingDocs.map((d) => d.documentType));
      const missing = profile.documents.filter((d) => !existingTypes.has(d.documentType));
      if (!missing.length) return;

      return Promise.all(
        missing.map((doc) =>
          ApplicationDocument.findOneAndUpdate(
            { applicationId: app._id, documentType: doc.documentType },
            {
              $setOnInsert: {
                fileName: doc.fileName,
                mimeType: doc.mimeType,
                fileData: doc.fileData,
                fileSize: doc.fileSize,
                uploadedAt: new Date(),
              },
            },
            { upsert: true },
          ).exec(),
        ),
      );
    }),
  );
}

/**
 * Permanently deletes a document record and its stored binary data.
 *
 * @param documentId - ApplicationDocument ObjectId string.
 * @param userId     - Authenticated user's ObjectId string.
 * @throws {AppError} `DOCUMENT_NOT_FOUND` (404) when document does not exist or not owned.
 */
export async function deleteDocument(documentId: string, userId: string): Promise<void> {
  const docOid = parseObjectId(documentId, 'documentId');
  const userOid = parseObjectId(userId, 'userId');

  const doc = await ApplicationDocument.findById(docOid).select('applicationId').lean().exec();
  if (!doc) {
    throw new AppError('DOCUMENT_NOT_FOUND', 'Document not found', 404);
  }

  await assertApplicationOwnership(doc.applicationId as Types.ObjectId, userOid);

  await ApplicationDocument.deleteOne({ _id: docOid }).exec();
}
