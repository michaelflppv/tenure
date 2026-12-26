/**
 * @fileoverview Business logic for applicant profile management.
 *
 * Handles reads and writes to the {@link ApplicantProfile} collection, as well
 * as contact-field updates on the parent {@link User} document. Separated from
 * auth.service to keep authentication concerns distinct from profile concerns.
 */

import mongoose from 'mongoose';
import { User } from '../models/index.js';
import { ApplicantProfile } from '../models/index.js';
import type { IApplicantDocument } from '../models/index.js';
import { type PublicUser, getPublicUser } from './auth.service.js';
import { AppError } from '../types/errors.js';
import { DocumentType } from '../types/enums.js';
import { syncProfileDocuments } from './applicationDocument.service.js';
import type { LocationValue } from '../types/location.js';

/** Editable fields for an applicant profile update. */
export interface UpdateApplicantProfileInput {
  firstName?: string;
  lastName?: string;
  slogan?: string;
  profilePictureURL?: string;
  phoneNumber?: string;
  location?: LocationValue;
}

export type { PublicUser };

/**
 * Serialisable metadata for a profile-level applicant document returned by API endpoints.
 */
export interface ProfileDocumentMeta {
  id: string;
  documentType: DocumentType;
  fileName: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: Date;
}

/** Maps a lean embedded subdocument to {@link ProfileDocumentMeta}. */
export function toProfileDocumentMeta(doc: IApplicantDocument): ProfileDocumentMeta {
  return {
    id: doc._id.toString(),
    documentType: doc.documentType,
    fileName: doc.fileName,
    mimeType: doc.mimeType,
    fileSize: doc.fileSize,
    uploadedAt: doc.uploadedAt,
  };
}

/**
 * Updates editable applicant profile fields for the authenticated user.
 *
 * `phoneNumber` is stored on {@link User}; other fields are stored on {@link ApplicantProfile}.
 * Only provided fields are changed.
 *
 * @param userId  MongoDB ObjectId string of the authenticated applicant user.
 * @param data    Editable applicant profile and contact fields.
 * @returns Fresh public user data after persistence, or `null` if the user no longer exists.
 */
export async function updateApplicantProfile(
  userId: string,
  data: UpdateApplicantProfileInput,
): Promise<PublicUser | null> {
  if (data.phoneNumber !== undefined) {
    await User.findByIdAndUpdate(userId, { $set: { phoneNumber: data.phoneNumber } }).exec();
  }

  const profileUpdates: Partial<
    Pick<
      UpdateApplicantProfileInput,
      'firstName' | 'lastName' | 'slogan' | 'profilePictureURL' | 'location'
    >
  > = {};
  if (data.firstName !== undefined) profileUpdates.firstName = data.firstName;
  if (data.lastName !== undefined) profileUpdates.lastName = data.lastName;
  if (data.slogan !== undefined) profileUpdates.slogan = data.slogan;
  if (data.profilePictureURL !== undefined)
    profileUpdates.profilePictureURL = data.profilePictureURL;
  if (data.location !== undefined) profileUpdates.location = data.location;

  if (Object.keys(profileUpdates).length > 0) {
    await ApplicantProfile.findOneAndUpdate({ userId }, { $set: profileUpdates }).exec();
  }

  return getPublicUser(userId);
}

/**
 * Returns all profile documents uploaded by the authenticated applicant.
 *
 * @param userId MongoDB ObjectId string of the authenticated applicant user.
 * @returns Applicant document metadata stored on the profile.
 * @throws {AppError} `PROFILE_NOT_FOUND` when the applicant profile is missing.
 */
export async function listApplicantDocuments(userId: string): Promise<ProfileDocumentMeta[]> {
  const profile = await ApplicantProfile.findOne({ userId }).select('documents').lean().exec();
  if (!profile) throw new AppError('PROFILE_NOT_FOUND', 'Applicant profile not found', 404);

  return (profile.documents ?? []).map(toProfileDocumentMeta);
}

/**
 * Adds an uploaded document to the applicant profile.
 *
 * The file is saved by multer; this service stores only metadata.
 *
 * @param userId       MongoDB ObjectId string of the authenticated applicant user.
 * @param file   Multer file metadata for the saved document.
 * @param documentType Enum value indicating the type of the uploaded document.
 * @returns Updated applicant document metadata list.
 * @throws {AppError} `PROFILE_NOT_FOUND` when the applicant profile is missing.
 */
export async function addApplicantDocument(
  userId: string,
  file: Express.Multer.File,
  documentType: DocumentType,
): Promise<ProfileDocumentMeta[]> {
  const document = {
    _id: new mongoose.Types.ObjectId(),
    documentType,
    fileName: file.originalname,
    mimeType: file.mimetype,
    fileSize: file.size,
    fileData: file.buffer,
    uploadedAt: new Date(),
  };

  const profile = await ApplicantProfile.findOneAndUpdate(
    { userId },
    { $push: { documents: document } },
    { returnDocument: 'after' },
  )
    .select('documents')
    .lean()
    .exec();

  if (!profile) throw new AppError('PROFILE_NOT_FOUND', 'Applicant profile not found', 404);

  await syncProfileDocuments(userId);

  return (profile.documents ?? []).map(toProfileDocumentMeta);
}

/**
 * Deletes an applicant document record from the profile.
 *
 * @param userId     MongoDB ObjectId string of the authenticated applicant user.
 * @param documentId Embedded document ObjectId string.
 * @returns Updated applicant document metadata list.
 * @throws {AppError} `PROFILE_NOT_FOUND` or `DOCUMENT_NOT_FOUND`.
 */
/** Fetches one embedded profile document, throwing standard errors when not found. */
async function findProfileDocument(
  userId: string,
  documentId: string,
): Promise<IApplicantDocument> {
  const profile = await ApplicantProfile.findOne({ userId }).select('documents').lean().exec();
  if (!profile) throw new AppError('PROFILE_NOT_FOUND', 'Applicant profile not found', 404);

  const document = profile.documents.find((item) => item._id.toString() === documentId);
  if (!document) throw new AppError('DOCUMENT_NOT_FOUND', 'Document not found', 404);

  return document;
}

export async function deleteApplicantDocument(
  userId: string,
  documentId: string,
): Promise<ProfileDocumentMeta[]> {
  const document = await findProfileDocument(userId, documentId);

  const updated = await ApplicantProfile.findOneAndUpdate(
    { userId },
    { $pull: { documents: { _id: document._id } } },
    { returnDocument: 'after' },
  )
    .select('documents')
    .lean()
    .exec();

  return (updated?.documents ?? []).map(toProfileDocumentMeta);
}

/**
 * Retrieves the raw bytes and metadata of a profile document for download.
 *
 * @param userId     MongoDB ObjectId string of the authenticated applicant user.
 * @param documentId Embedded document ObjectId string.
 * @returns Object containing the binary buffer, MIME type, and original file name.
 * @throws {AppError} `PROFILE_NOT_FOUND` or `DOCUMENT_NOT_FOUND`.
 */
export async function getApplicantDocumentFile(
  userId: string,
  documentId: string,
): Promise<{ buffer: Buffer; mimeType: string; fileName: string }> {
  const document = await findProfileDocument(userId, documentId);
  return { buffer: document.fileData, mimeType: document.mimeType, fileName: document.fileName };
}
