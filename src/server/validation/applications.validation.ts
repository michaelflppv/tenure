/**
 * @fileoverview Zod validation schemas for the '/api/v1/applications' endpoint group.
 */

import { z } from 'zod';
import { ApplicantStage, CompanyStage, DocumentType } from '../types/enums.js';

/** Schema for 'POST /api/v1/applications'. */
export const createApplicationSchema = z.object({
  jobPostingId: z.string().min(1, 'jobPostingId is required'),
  applicantStage: z.enum(ApplicantStage).optional(),
});

/** Schema for 'PATCH /api/v1/applications/:id/applicant-stage'. */
export const updateApplicantStageSchema = z.object({
  toStage: z.enum(ApplicantStage),
});

/** Schema for 'PATCH /api/v1/applications/:id/company-stage'. */
export const updateCompanyStageSchema = z.object({
  toStage: z.enum(CompanyStage),
});

/** Schema for 'PATCH /api/v1/applications/:id/notes'. */
export const updateNotesSchema = z.object({
  userNotes: z.string().max(10000, 'Notes may not exceed 10 000 characters'),
});

/** Schema for 'POST /api/v1/applications/:id/documents' to validate the document type being uploaded. */
export const uploadDocumentSchema = z.object({
  documentType: z.enum(DocumentType, {
    error: `documentType must be one of: ${Object.values(DocumentType).join(', ')}`,
  }),
});

export type CreateApplicationBody = z.infer<typeof createApplicationSchema>;
export type UpdateApplicantStageBody = z.infer<typeof updateApplicantStageSchema>;
export type UpdateCompanyStageBody = z.infer<typeof updateCompanyStageSchema>;
export type UpdateNotesBody = z.infer<typeof updateNotesSchema>;
export type UploadDocumentBody = z.infer<typeof uploadDocumentSchema>;
