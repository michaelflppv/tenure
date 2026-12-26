/**
 * @fileoverview Shared helpers for Application ownership and access guards.
 */

import { Types } from 'mongoose';
import { Application, type IJobPosting } from '../models/index.js';
import { AppError } from '../types/errors.js';

/**
 * Confirms an Application exists and belongs to the given user.
 *
 * @param applicationId - Application ObjectId.
 * @param userId        - Authenticated user ObjectId.
 * @throws {AppError} 'APPLICATION_NOT_FOUND' (404) when no matching record is found.
 */
export async function assertApplicationOwnership(
  applicationId: Types.ObjectId,
  userId: Types.ObjectId,
): Promise<void> {
  const exists = await Application.exists({ _id: applicationId, userId }).exec();
  if (!exists) {
    throw new AppError('APPLICATION_NOT_FOUND', 'Application not found', 404);
  }
}

/**
 * Confirms an Application exists and that its linked JobPosting is owned by the given company.
 *
 * @param appOid     - Application ObjectId.
 * @param companyOid - Authenticated company user's ObjectId.
 * @throws {AppError} 'APPLICATION_NOT_FOUND' (404) when the application does not exist.
 * @throws {AppError} 'FORBIDDEN' (403) when the posting is not owned by this company.
 */
export async function assertCompanyOwnsApplication(
  appOid: Types.ObjectId,
  companyOid: Types.ObjectId,
): Promise<void> {
  const app = await Application.findById(appOid)
    .populate<{ jobPostingId: IJobPosting }>('jobPostingId')
    .exec();

  if (!app) {
    throw new AppError('APPLICATION_NOT_FOUND', 'Application not found', 404);
  }

  const posting = app.jobPostingId as IJobPosting;
  if (!posting.companyId.equals(companyOid)) {
    throw new AppError('FORBIDDEN', 'You do not own the posting linked to this application', 403);
  }
}
