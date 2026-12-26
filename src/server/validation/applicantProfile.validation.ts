/**
 * @fileoverview Zod validation schemas for the `/api/v1/applicants` endpoint group.
 */

import { z } from 'zod';
import { DocumentType } from '../types/enums.js';
import { locationValueSchema } from './location.validation.js';

/** Schema for `PATCH /api/v1/applicants/profile` request body. */
export const updateApplicantProfileSchema = z
  .object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    slogan: z.string().trim().min(1).max(120).optional(),
    profilePictureURL: z.union([z.string().url(), z.literal('')]).optional(),
    phoneNumber: z.string().optional(),
    location: locationValueSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one profile field must be provided',
  });

/** Schema for `POST /api/v1/applicants/documents` request body (non-file fields). */
export const uploadApplicantDocumentSchema = z.object({
  documentType: z.enum(Object.values(DocumentType) as [string, ...string[]]),
});

/** Schema for `DELETE /api/v1/applicants/documents/:documentId` route params. */
export const applicantDocumentParamsSchema = z.object({
  documentId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid document id'),
});
