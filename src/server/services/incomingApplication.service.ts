/**
 * @fileoverview Business logic for the company-facing incoming applications view.
 */

import {
  JobPosting,
  Application,
  ApplicantProfile,
  User,
  ApplicationDocument,
} from '../models/index.js';
import { CompanyStage } from '../types/enums.js';
import { AppError } from '../types/errors.js';
import { parseObjectId } from '../utils/db.js';
import type { LocationValue } from '../types/location.js';

/**
 * Incoming application record returned by the company-side applications list endpoint.
 * Contains applicant profile data and document metadata for display in the company dashboard.
 */
export interface IncomingApplicationItem {
  applicationId: string;
  companyStage: CompanyStage;
  submittedAt: Date;
  applicant: {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber?: string;
    profilePictureURL?: string;
    location?: LocationValue;
  };
  documents: {
    id: string;
    documentType: string;
    fileName: string;
    mimeType: string;
    fileSize: number;
    uploadedAt: Date;
  }[];
}

/**
 * Normalises a persisted ApplicantProfile location into a display string.
 *
 * The location is stored as a structured subdocument
 * (`{ label, city, region, country }`), but this endpoint's contract exposes it
 * as a single string. Prefers the pre-composed `label`, falling back to a
 * comma-joined `city`/`region`/`country`, and tolerates legacy plain-string values.
 */
function formatApplicantLocation(location: unknown): string | undefined {
  if (location == null) return undefined;
  if (typeof location === 'string') return location.trim() || undefined;
  if (typeof location === 'object') {
    const loc = location as { label?: string; city?: string; region?: string; country?: string };
    if (loc.label && loc.label.trim()) return loc.label.trim();
    const parts = [loc.city, loc.region, loc.country].filter(
      (p): p is string => typeof p === 'string' && p.trim().length > 0,
    );
    return parts.length ? parts.join(', ') : undefined;
  }
  return undefined;
}

/**
 * Returns all submitted applications for a job posting, including the applicant's
 * profile data and document metadata.
 *
 * @param postingId     - JobPosting ObjectId string.
 * @param companyUserId - Authenticated company user's ObjectId string (ownership check).
 * @throws {AppError} `POSTING_NOT_FOUND` (404) when the posting does not exist or is not owned by this company.
 */
export async function getIncomingApplications(
  postingId: string,
  companyUserId: string,
): Promise<IncomingApplicationItem[]> {
  const postingOid = parseObjectId(postingId, 'postingId');
  const companyOid = parseObjectId(companyUserId, 'companyUserId');

  const posting = await JobPosting.findOne({ _id: postingOid, companyId: companyOid })
    .lean()
    .exec();
  if (!posting) {
    throw new AppError('POSTING_NOT_FOUND', 'Job posting not found', 404);
  }

  const applications = await Application.find({
    jobPostingId: postingOid,
    submittedAt: { $ne: null },
  })
    .lean()
    .exec();

  if (applications.length === 0) return [];

  return Promise.all(
    applications.map(async (app) => {
      const [profile, user, docs] = await Promise.all([
        ApplicantProfile.findOne({ userId: app.userId }).lean().exec(),
        User.findById(app.userId).select('email phoneNumber').lean().exec(),
        ApplicationDocument.find({ applicationId: app._id }).select('-fileData').lean().exec(),
      ]);

      return {
        applicationId: app._id.toString(),
        companyStage: app.companyStage as CompanyStage,
        submittedAt: app.submittedAt as Date,
        applicant: {
          firstName: profile?.firstName ?? '',
          lastName: profile?.lastName ?? '',
          email: user?.email ?? '',
          ...(user?.phoneNumber != null ? { phoneNumber: user.phoneNumber } : {}),
          ...(profile?.profilePictureURL != null
            ? { profilePictureURL: profile.profilePictureURL }
            : {}),
          ...((): { location?: string } => {
            const location = formatApplicantLocation(profile?.location);
            return location != null ? { location } : {};
          })(),
        },
        documents: docs.map((d) => ({
          id: d._id.toString(),
          documentType: d.documentType,
          fileName: d.fileName,
          mimeType: d.mimeType,
          fileSize: d.fileSize,
          uploadedAt: d.uploadedAt,
        })),
      };
    }),
  );
}
