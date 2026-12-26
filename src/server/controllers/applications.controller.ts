/**
 * @fileoverview HTTP request handlers for the `/api/v1/applications` endpoint group.
 */

import { type Request, type Response, type NextFunction } from 'express';
import {
  getUserApplications,
  getUserInterviewInvitations,
  getApplicationById,
  createApplication,
  updateApplicantStage,
  updateCompanyStage,
  updateApplicationNotes,
  submitApplication,
  deleteApplication,
} from '../services/application.service.js';
import {
  getApplicationNews,
  getApplicationNewsSummary,
} from '../services/news/newsAccess.service.js';
import { syncProfileDocuments } from '../services/applicationDocument.service.js';
import { requireObjectIdParam } from '../utils/db.js';
import type {
  CreateApplicationBody,
  UpdateApplicantStageBody,
  UpdateCompanyStageBody,
  UpdateNotesBody,
} from '../validation/applications.validation.js';

// Application management

/**
 * Handles `GET /api/v1/applications`. Returns all applications with the
 * associated posting's fields.
 *
 * @param req  Authenticated request (req.userId injected by checkAuthentication).
 * @param res  Sends `{ data: ApplicationItem[], error: null }` (200).
 * @param next Receives any lookup or service errors.
 */
export async function getApplicationsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const applications = await getUserApplications(req.userId!);
    res.status(200).json({ data: applications, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/applications/interview-invitations`. Returns all
 * company-sent interview appointments for the authenticated applicant.
 *
 * @param req  Authenticated Applicant request.
 * @param res  Sends `{ data: InterviewInvitationItem[], error: null }` (200).
 * @param next Receives lookup or service errors.
 */
export async function getInterviewInvitationsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const invitations = await getUserInterviewInvitations(req.userId!);
    res.status(200).json({ data: invitations, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/applications/:id`. Returns the full
 * detail for a single application.
 *
 * @param req  Authenticated request with `id` in params.
 * @param res  Sends `{ data: ApplicationItem, error: null }` (200).
 * @param next Receives VALIDATION_ERROR (400) or APPLICATION_NOT_FOUND (404).
 */
export async function getApplicationByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const applicationId = requireObjectIdParam(req.params.id, 'id');
  try {
    const application = await getApplicationById(applicationId, req.userId!);
    res.status(200).json({ data: application, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `POST /api/v1/applications`. Creates a new Application linking
 * the authenticated applicant to a platform job posting.
 *
 * @param req  Authenticated request whose body matches CreateApplicationBody.
 * @param res  Sends `{ data: ApplicationItem, error: null }` (201).
 * @param next Receives POSTING_NOT_FOUND (404) or VALIDATION_ERROR (400).
 */
export async function createApplicationController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { jobPostingId, applicantStage } = req.body as CreateApplicationBody;
    const application = await createApplication(req.userId!, jobPostingId, applicantStage);
    syncProfileDocuments(req.userId!, application.id).catch(() => undefined);
    res.status(201).json({ data: application, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `PATCH /api/v1/applications/:id/applicant-stage`. Moves the applicant's
 * Kanban card to a new stage.
 *
 * @param req  Authenticated Applicant request with `id` in params and UpdateApplicantStageBody.
 * @param res  Sends `{ data: null, error: null }` (200).
 * @param next Receives VALIDATION_ERROR (400) or APPLICATION_NOT_FOUND (404).
 */
export async function patchApplicantStageController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const applicationId = requireObjectIdParam(req.params.id, 'id');
  try {
    const { toStage } = req.body as UpdateApplicantStageBody;
    await updateApplicantStage(applicationId, req.userId!, toStage);
    res.status(200).json({ data: null, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `PATCH /api/v1/applications/:id/company-stage`. Sets the company's recruitment
 * status on an application and appends a tageTransitionLog entry.
 *
 * @param req  Authenticated Company request with `id` in params and UpdateCompanyStageBody.
 * @param res  Sends `{ data: null, error: null }` (200).
 * @param next Receives VALIDATION_ERROR (400), APPLICATION_NOT_FOUND (404), or FORBIDDEN (403).
 */
export async function patchCompanyStageController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const applicationId = requireObjectIdParam(req.params.id, 'id');
  try {
    const { toStage } = req.body as UpdateCompanyStageBody;
    await updateCompanyStage(applicationId, req.userId!, toStage);
    res.status(200).json({ data: null, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `PATCH /api/v1/applications/:id/notes`. Persists updated free-text notes.
 *
 * @param req  Authenticated request with `id` in params and UpdateNotesBody.
 * @param res  Sends `{ data: null, error: null }` (200).
 * @param next Receives VALIDATION_ERROR (400) or APPLICATION_NOT_FOUND (404).
 */
export async function updateApplicationNotesController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const applicationId = requireObjectIdParam(req.params.id, 'id');
  try {
    const { userNotes } = req.body as UpdateNotesBody;
    await updateApplicationNotes(applicationId, req.userId!, userNotes);
    res.status(200).json({ data: null, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `POST /api/v1/applications/:id/apply`. Submits the application
 * to the company by setting `submittedAt` and moving the stage to `Applied`.
 *
 * @param req  Authenticated request with `id` in params.
 * @param res  Sends `{ data: null, error: null }` (200).
 * @param next Receives VALIDATION_ERROR (400) or APPLICATION_NOT_FOUND (404).
 */
export async function submitApplicationController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const applicationId = requireObjectIdParam(req.params.id, 'id');
  try {
    await submitApplication(applicationId, req.userId!);
    res.status(200).json({ data: null, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `DELETE /api/v1/applications/:id`. Permanently deletes the
 * application and all associated documents.
 *
 * @param req  Authenticated request with `id` in params.
 * @param res  Sends `{ data: null, error: null }` (200) on success.
 * @param next Receives VALIDATION_ERROR (400) or APPLICATION_NOT_FOUND (404).
 */
export async function deleteApplicationController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const applicationId = requireObjectIdParam(req.params.id, 'id');
  try {
    await deleteApplication(applicationId, req.userId!);
    res.status(200).json({ data: null, error: null });
  } catch (err) {
    next(err);
  }
}

// News

/**
 * Handles `GET /api/v1/applications/:applicationId/news`.
 *
 * Validates the route parameter, requires an authenticated applicant user, then
 * delegates ownership checks and company-news loading to the service layer.
 *
 * @param req  Authenticated request containing `applicationId` in params.
 * @param res  Sends `{ data: { articles, totalCount, isLimited }, error: null }`.
 * @param next Receives validation, authorization, lookup, and provider errors.
 */
export async function getApplicationNewsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const applicationId = requireObjectIdParam(req.params.applicationId, 'applicationId');
  try {
    const result = await getApplicationNews(req.userId!, applicationId, req.subscription!);
    res.status(200).json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/applications/:applicationId/news/summary`.
 *
 * Validates the route parameter, requires an authenticated applicant
 * user, then delegates ownership and summary generation to service layer.
 *
 * @param req  Authenticated request containing `applicationId` in params.
 * @param res  Sends `{ data: { summary: string | null }, error: null }`.
 * @param next Receives validation, authorization, lookup, and provider errors.
 */
export async function getApplicationNewsSummaryController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const applicationId = requireObjectIdParam(req.params.applicationId, 'applicationId');
  try {
    const result = await getApplicationNewsSummary(req.userId!, applicationId);
    res.status(200).json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}
