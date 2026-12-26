/**
 * @fileoverview Business logic for applicant job-comparison selections.
 */

import { Application, JobComparison, type ISubscription } from '../models/index.js';
import { AppError } from '../types/errors.js';
import { parseObjectId } from '../utils/db.js';
import { config } from '../config.js';
import { isPremiumActive } from './subscription.service.js';

export interface JobComparisonSelection {
  applicationIds: string[];
}

/**
 * Returns the applicant's persisted comparison selection, pruning applications
 * that were deleted or no longer belong to the applicant.
 */
export async function getJobComparisonSelection(userId: string): Promise<JobComparisonSelection> {
  const userOid = parseObjectId(userId, 'userId');

  // Finds the current applicant's saved job-comparison.
  const comparison = await JobComparison.findOne({ userId: userOid }).lean().exec();
  if (!comparison) return { applicationIds: [] };

  // Finds the saved applications that still exist and belong to the applicant.
  const ownedApplications = await Application.find({
    _id: { $in: comparison.applicationIds },
    userId: userOid,
  })
    .select('_id')
    .lean()
    .exec();
  const ownedIds = new Set(ownedApplications.map((application) => application._id.toString()));
  // Keep only the valid application IDs.
  const applicationIds = comparison.applicationIds
    .map((id) => id.toString())
    .filter((id) => ownedIds.has(id));

  // If some saved application IDs are no longer valid, update the comparison.
  if (applicationIds.length !== comparison.applicationIds.length) {
    await JobComparison.updateOne(
      { userId: userOid },
      { applicationIds: applicationIds.map((id) => parseObjectId(id, 'applicationIds')) },
    ).exec();
  }

  return { applicationIds };
}

/**
 * Replaces the applicant's persisted comparison selection.
 *
 * Free-tier Applicants are capped on the size of a single comparison
 * selection (see {@link config.freeTierComparisonSelectionLimit}); Premium-active
 * callers may select any number of applications.
 *
 * @param userId         MongoDB ObjectId string of the authenticated applicant.
 * @param applicationIds Requested application ids to persist as the new selection.
 * @param subscription   The caller's already-fetched subscription document, or
 *                        `null` if none exists yet (treated as Free-tier)
 *                        (attached to `req.subscription` by `attachSubscription()`).
 * @throws {AppError} `COMPARISON_LIMIT_REACHED` (HTTP 403) if a non-Premium
 *         caller's deduped selection exceeds the Free-tier limit.
 */
export async function updateJobComparisonSelection(
  userId: string,
  applicationIds: string[],
  subscription: ISubscription | null,
): Promise<JobComparisonSelection> {
  const userOid = parseObjectId(userId, 'userId');
  // Remove duplicate application IDs from the selection. (Set -> Array)
  const uniqueApplicationIds = [...new Set(applicationIds)];

  if (
    !isPremiumActive(subscription) &&
    uniqueApplicationIds.length > config.freeTierComparisonSelectionLimit
  ) {
    throw new AppError(
      'COMPARISON_LIMIT_REACHED',
      `Free plan comparisons are limited to ${config.freeTierComparisonSelectionLimit} applications at a time. Upgrade to Premium for unlimited comparisons.`,
      403,
    );
  }

  const applicationOids = uniqueApplicationIds.map((id) => parseObjectId(id, 'applicationIds'));

  // Make sure every application still exists and belongs to the applicant.
  if (applicationOids.length > 0) {
    const ownedCount = await Application.countDocuments({
      _id: { $in: applicationOids },
      userId: userOid,
    }).exec();

    if (ownedCount !== applicationOids.length) {
      throw new AppError(
        'APPLICATION_NOT_FOUND',
        'One or more comparison applications were not found',
        404,
      );
    }
  }

  // Create the comparison document if it doesn't exist yet, otherwise update it.
  await JobComparison.updateOne(
    { userId: userOid },
    { applicationIds: applicationOids },
    { upsert: true },
  ).exec();

  return { applicationIds: uniqueApplicationIds };
}
