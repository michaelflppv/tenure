/**
 * @fileoverview Business logic for applicant platform-level digest settings.
 */

import { ApplicantProfile, type IApplicantProfile } from '../models/index.js';
import { AppError } from '../types/errors.js';
import { parseObjectId } from '../utils/db.js';

/** Shape returned by both read and update operations. */
export interface DigestSettingsResult {
  enabled: boolean;
  frequency: 'daily' | 'weekly';
}

/**
 * Returns the digest settings for the authenticated applicant.
 *
 * @param userId - Authenticated applicant User ObjectId string.
 * @returns The current digest settings subdocument.
 * @throws {AppError} PROFILE_NOT_FOUND (404) when no profile exists for this user.
 */
export async function getDigestSettings(userId: string): Promise<DigestSettingsResult> {
  const userOid = parseObjectId(userId, 'userId');

  const profile = (await ApplicantProfile.findOne({ userId: userOid })
    .select('digestSettings')
    .lean()
    .exec()) as Pick<IApplicantProfile, 'digestSettings'> | null;

  if (!profile) {
    throw new AppError('PROFILE_NOT_FOUND', 'Applicant profile not found', 404);
  }

  return profile.digestSettings;
}

/**
 * Partially updates the digest settings for the authenticated applicant.
 *
 * @param userId - Authenticated applicant User ObjectId string.
 * @param patch  - Partial update: enabled and/or frequency.
 * @returns The updated digest settings subdocument.
 * @throws {AppError} PROFILE_NOT_FOUND (404) when no profile exists for this user.
 */
export async function updateDigestSettings(
  userId: string,
  patch: { enabled?: boolean; frequency?: 'daily' | 'weekly' },
): Promise<DigestSettingsResult> {
  const userOid = parseObjectId(userId, 'userId');

  const $set: Record<string, unknown> = {};
  if (patch.enabled !== undefined) $set['digestSettings.enabled'] = patch.enabled;
  if (patch.frequency !== undefined) $set['digestSettings.frequency'] = patch.frequency;

  const updated = (await ApplicantProfile.findOneAndUpdate(
    { userId: userOid },
    { $set },
    { returnDocument: 'after', runValidators: true, lean: true },
  ).exec()) as (IApplicantProfile & { digestSettings: DigestSettingsResult }) | null;

  if (!updated) {
    throw new AppError('PROFILE_NOT_FOUND', 'Applicant profile not found', 404);
  }

  return updated.digestSettings;
}
