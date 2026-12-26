/**
 * @fileoverview HTTP request handlers for the job posting endpoint group.
 */

import { type Request, type Response, type NextFunction } from 'express';
import * as jobPostingService from '../services/jobPosting.service.js';
import * as companyService from '../services/company.service.js';
import {
  getNewsByCompanyUserId,
  getSummaryByCompanyUserId,
} from '../services/news/newsAccess.service.js';
import { getIncomingApplications } from '../services/incomingApplication.service.js';
import { getDocumentFileForCompany } from '../services/applicationDocument.service.js';
import { parseJobPostingFromText } from '../services/jobPostingParser.service.js';
import { requireObjectIdParam } from '../utils/db.js';
import { PostingViewEvent } from '../models/index.js';
import { JobField, UserRole } from '../types/enums.js';
import { AppError } from '../types/errors.js';
import { PDFParse } from 'pdf-parse';

/**
 * Handles `POST /api/v1/job-posting`.
 *
 * Creates a new job posting for the authenticated company.
 *
 * @param req   Request whose body has been validated against `createJobPostingSchema`.
 * @param res   Sends HTTP 201 with `{ data: IJobPosting, error: null }`.
 * @param next  Receives any unexpected error.
 */
export async function createJobPostingController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const jobPosting = await jobPostingService.createJobPosting({
      ...req.body,
      companyId: req.userId,
    });
    res.status(201).json({ data: jobPosting, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/job-posting/:id`.
 *
 * If called by the owning company, any status is returned.
 * Public callers only see active postings.
 */
export async function getJobPostingController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const postingId = requireObjectIdParam(req.params.id, 'id');
    const detail = await jobPostingService.getJobPostingDetail(postingId, req.userId);
    res.status(200).json({ data: detail, error: null });
    PostingViewEvent.create({
      jobPostingId: detail.id,
      jobCategory: detail.jobField ?? JobField.Other,
    }).catch(console.error);
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/companies/:companyId/job-postings`.
 *
 * If called by the owning company, all statuses are returned.
 * Public callers only see active postings.
 */
export async function getCompanyJobPostingsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const companyId = requireObjectIdParam(req.params.companyId, 'companyId');
    const postings = await jobPostingService.getCompanyJobPostings(companyId, req.userId);
    res.status(200).json({ data: postings, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `PUT /api/v1/job-posting/:id`.
 *
 * Updates a job posting owned by the authenticated company.
 */
export async function updateJobPostingController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const postingId = requireObjectIdParam(req.params.id, 'id');
    const posting = await jobPostingService.updateJobPosting(postingId, req.userId!, req.body);
    res.status(200).json({ data: posting, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `DELETE /api/v1/job-posting/:id`.
 *
 * Hard-deletes a job posting owned by the authenticated company.
 */
export async function deleteJobPostingController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const postingId = requireObjectIdParam(req.params.id, 'id');
    await jobPostingService.deleteJobPosting(postingId, req.userId!);
    res.status(200).json({ data: null, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/companies/:companyId/profile`. Returns public company
 * profile fields for the given company.
 *
 * @param req   Request with `:companyId` path parameter.
 * @param res   Sends HTTP 200 with `{ data: CompanyProfilePublic, error: null }`.
 * @param next  Receives any unexpected error.
 */
export async function getCompanyProfileController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const companyId = requireObjectIdParam(req.params.companyId, 'companyId');
    const profile = await companyService.getCompanyProfile(companyId);
    res.status(200).json({ data: profile, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/companies/:companyId/news`. Returns company news articles
 * for a posting view where no applicationId exists yet. Accessible to Applicants
 * (Free-tier count limited) and to the owning company (unlimited, for its
 * Overview tab).
 *
 * @param req   Authenticated Applicant or owning-Company request with `:companyId` in params.
 * @param res   Sends HTTP 200 with `{ data: { articles, totalCount, isLimited }, error: null }`.
 * @param next  Receives PROFILE_NOT_FOUND and unexpected errors.
 */
export async function getCompanyNewsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const companyId = requireObjectIdParam(req.params.companyId, 'companyId');
    // The owning company (validated by allowApplicantOrOwningCompany) sees its
    // full news history, bypassing the Applicant Free-tier count cap.
    const isOwningCompany = req.userRole === UserRole.Company;
    const result = await getNewsByCompanyUserId(companyId, req.subscription ?? null, {
      bypassFreeTierLimit: isOwningCompany,
    });
    res.status(200).json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/companies/:companyId/news/summary`. Returns the persisted AI
 * news summary for the company. Accessible to Premium Applicants and to the owning
 * company (for its Overview tab).
 *
 * @param req   Authenticated Premium Applicant or owning-Company request with `:companyId` in params.
 * @param res   Sends HTTP 200 with `{ data: { summary: string | null }, error: null }`.
 * @param next  Receives PROFILE_NOT_FOUND and unexpected errors.
 */
export async function getCompanyNewsSummaryController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const companyId = requireObjectIdParam(req.params.companyId, 'companyId');
    const result = await getSummaryByCompanyUserId(companyId);
    res.status(200).json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/job-posting/:id/applications`.
 *
 * Returns all submitted applications for a job posting owned by the authenticated company,
 * including applicant profile data and document metadata.
 *
 * @param req   Authenticated company request with `:id` posting ObjectId.
 * @param res   Sends HTTP 200 with `{ data: IncomingApplicationItem[], error: null }`.
 * @param next  Receives POSTING_NOT_FOUND and unexpected errors.
 */
export async function getIncomingApplicationsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const postingId = requireObjectIdParam(req.params.id, 'id');
    const result = await getIncomingApplications(postingId, req.userId!);
    res.status(200).json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/job-posting/:id/applications/:applicationId/documents/:documentId`.
 *
 * Streams a document binary to the company user, validating that the document belongs
 * to an application for a posting owned by this company.
 *
 * @param req   Authenticated company request with `:id`, `:applicationId`, `:documentId` params.
 * @param res   Streams the file with Content-Type and Content-Disposition headers.
 * @param next  Receives DOCUMENT_NOT_FOUND, POSTING_NOT_FOUND and unexpected errors.
 */
export async function downloadApplicantDocumentController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    // :id is validated for format; posting ownership is enforced inside the service
    requireObjectIdParam(req.params.id, 'id');
    const applicationId = requireObjectIdParam(req.params.applicationId, 'applicationId');
    const documentId = requireObjectIdParam(req.params.documentId, 'documentId');
    const { buffer, mimeType, fileName } = await getDocumentFileForCompany(
      documentId,
      applicationId,
      req.userId!,
    );
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.send(buffer);
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `POST /api/v1/job-posting/parse`.
 *
 * Extracts text from an uploaded PDF file and uses an LLM to parse it into structured job posting data.
 */
export async function parseJobPostingController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.file || !req.file.buffer) {
      throw new AppError('PARSE_ERROR', 'A PDF file is required.', 400);
    }

    let text = '';
    try {
      const parser = new PDFParse({ data: req.file.buffer });
      const result = await parser.getText();
      if (typeof (parser as any).destroy === 'function') {
        await (parser as any).destroy();
      }
      text = result.text;
    } catch (error) {
      throw new AppError('PARSE_ERROR', 'Failed to extract text from the provided PDF file.', 400);
    }

    if (!text || text.trim().length === 0) {
      throw new AppError('PARSE_ERROR', 'No text could be extracted from the provided PDF file.', 400);
    }

    const parsedData = await parseJobPostingFromText(text);
    res.status(200).json({ data: parsedData, error: null });
  } catch (err) {
    next(err);
  }
}
