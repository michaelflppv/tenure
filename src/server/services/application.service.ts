/**
 * @fileoverview Business logic for applicant-owned Application records.
 *
 * Provides functions for listing, fetching, creating, updating,
 * and deleting Application documents.
 */

import { Types } from 'mongoose';
import {
  Application,
  JobPosting,
  CompanyProfile,
  Appointment,
  ApplicationDocument,
  StageTransitionLog,
  User,
  type IJobPosting,
} from '../models/index.js';
import { ApplicantStage, CompanyStage, JobPostingStatus } from '../types/enums.js';
import { AppError } from '../types/errors.js';
import { parseObjectId } from '../utils/db.js';
import { toItem } from './appointment.service.js';
import type { LocationValue } from '../types/location.js';

// Interfaces

/** Application record returned by all application endpoints. */
export interface ApplicationItem {
  id: string;
  applicantStage: ApplicantStage;
  userNotes: string;
  submittedAt: Date | undefined;
  updatedAt: Date;
  jobPostingId: string;
  companyId: string;
  companyName: string;
  jobTitle: string;
  location: LocationValue;
  contractType: string;
  workArrangement: string;
  salaryMin: number | undefined;
  salaryMax: number | undefined;
  currency: string | undefined;
  hasAppointment: boolean;
  companyStage?: CompanyStage | null | undefined;
  hasOffer: boolean;
  companyContactEmail?: string;
  // Application card details
  jobDescription?: string;
  benefits?: string[];
  startDate?: Date | undefined;
  appointments?: AppointmentItem[];
}

/** Appointment sub-shape embedded in ApplicationItem. */
export interface AppointmentItem {
  id: string;
  title: string;
  startDateTime: Date;
  endDateTime: Date | undefined;
  callLink: string | undefined;
  location: string | undefined;
  sentAt: Date | undefined;
}

/** Applicant-facing interview invitation with enough application context for profile UI. */
export interface InterviewInvitationItem {
  application: ApplicationItem;
  appointment: AppointmentItem;
}

// Helpers

/** Loads the posting for an application and resolves the company name. */
async function resolvePosting(posting: IJobPosting): Promise<{ companyName: string }> {
  const company = await CompanyProfile.findOne({ userId: posting.companyId })
    .select('companyName')
    .lean()
    .exec();
  return { companyName: company?.companyName ?? 'Unknown Company' };
}

/** Builds an ApplicationItem from Application and its populated JobPosting. */
function buildListItem(
  app: {
    _id: Types.ObjectId;
    applicantStage: ApplicantStage;
    userNotes: string;
    submittedAt?: Date;
    updatedAt: Date;
    companyStage?: CompanyStage | null;
  },
  posting: IJobPosting,
  companyName: string,
  hasAppointment = false,
): ApplicationItem {
  return {
    id: app._id.toString(),
    applicantStage: app.applicantStage,
    userNotes: app.userNotes,
    submittedAt: app.submittedAt,
    updatedAt: app.updatedAt,
    jobPostingId: posting._id.toString(),
    companyId: posting.companyId.toString(),
    companyName,
    jobTitle: posting.title,
    location: posting.location,
    contractType: posting.contractType,
    workArrangement: posting.workArrangement,
    salaryMin: posting.salaryMin,
    salaryMax: posting.salaryMax,
    currency: posting.currency,
    hasAppointment,
    companyStage: app.companyStage,
    hasOffer: app.companyStage === CompanyStage.Offer,
  };
}

// Service functions

/**
 * Returns all applications belonging to the given user together with associated
 * job posting's fields.
 *
 * @param userId - Authenticated user's ObjectId string.
 * @returns Array of flattened ApplicationItem objects for the Kanban board.
 */
export async function getUserApplications(userId: string): Promise<ApplicationItem[]> {
  const userOid = parseObjectId(userId, 'userId');
  const applications = await Application.find({ userId: userOid }).lean().exec();

  if (applications.length === 0) return [];

  // Fetch all referenced postings in one round-trip.
  const postingIds = applications.map((a) => a.jobPostingId);
  const postings = await JobPosting.find({ _id: { $in: postingIds } })
    .lean()
    .exec();
  const postingMap = new Map(postings.map((p) => [p._id.toString(), p]));

  // Fetch all referenced company profiles in one round-trip.
  const companyUserIds = postings.map((p) => p.companyId);
  const profiles = await CompanyProfile.find({ userId: { $in: companyUserIds } })
    .select('userId companyName')
    .lean()
    .exec();
  const profileMap = new Map(profiles.map((c) => [c.userId.toString(), c.companyName]));

  // Identify which applications have a sent appointment (sentAt is set).
  const sentAppointments = await Appointment.find({
    applicationId: { $in: applications.map((a) => a._id) },
    sentAt: { $ne: null },
  })
    .select('applicationId')
    .lean()
    .exec();
  const appointmentSet = new Set(sentAppointments.map((a) => a.applicationId.toString()));

  // Build the result by matching applications to their postings and resolving company names.
  const results: ApplicationItem[] = [];
  for (const app of applications) {
    const posting = postingMap.get(app.jobPostingId.toString());
    if (!posting) continue;
    const companyName = profileMap.get(posting.companyId.toString()) ?? 'Unknown Company';
    results.push(buildListItem(app, posting, companyName, appointmentSet.has(app._id.toString())));
  }

  return results;
}

/**
 * Returns the full card detail for a single application.
 *
 * @param applicationId - Application ObjectId string.
 * @param userId        - Authenticated user's ObjectId string (ownership check).
 * @throws {AppError} `APPLICATION_NOT_FOUND` (404) when not found or not owned.
 */
export async function getApplicationById(
  applicationId: string,
  userId: string,
): Promise<ApplicationItem> {
  const appOid = parseObjectId(applicationId, 'applicationId');
  const userOid = parseObjectId(userId, 'userId');

  // Ownership-checked fetch of the application
  const app = await Application.findOne({ _id: appOid, userId: userOid }).lean().exec();
  if (!app) {
    throw new AppError('APPLICATION_NOT_FOUND', 'Application not found', 404);
  }

  // Load the linked posting
  const posting = await JobPosting.findById(app.jobPostingId).lean().exec();
  if (!posting) {
    throw new AppError('APPLICATION_NOT_FOUND', 'Associated job posting not found', 404);
  }

  const { companyName } = await resolvePosting(posting);

  // Load the company user's contact email for the applicant detail view.
  const companyUser = await User.findById(posting.companyId).select('email').lean().exec();

  // Load only sent appointments for the applicant detail view.
  const appointmentDocs = await Appointment.find({
    applicationId: appOid,
    sentAt: { $ne: null },
  })
    .lean()
    .exec();
  const appointments: AppointmentItem[] = appointmentDocs.map(toItem);

  return {
    ...buildListItem(app, posting, companyName, appointments.length > 0),
    jobDescription: posting.description,
    benefits: posting.benefits,
    startDate: posting.startDate,
    appointments,
    ...(companyUser?.email !== undefined && { companyContactEmail: companyUser.email }),
  };
}

/**
 * Creates a new Application linking an applicant to a job posting.
 *
 * @param userId       - Authenticated user's ObjectId string.
 * @param jobPostingId - Target JobPosting ObjectId string.
 * @param applicantStage - Initial Kanban stage (defaults to ApplicantStage.Saved).
 * @throws {AppError} `POSTING_NOT_FOUND` (404) when the posting does not exist or is not Active.
 */
export async function createApplication(
  userId: string,
  jobPostingId: string,
  applicantStage: ApplicantStage = ApplicantStage.Saved,
): Promise<ApplicationItem> {
  const userOid = parseObjectId(userId, 'userId');
  const postingOid = parseObjectId(jobPostingId, 'jobPostingId');

  // Ensure the posting exists and open to applications
  const posting = await JobPosting.findOne({ _id: postingOid, status: JobPostingStatus.Active })
    .lean()
    .exec();
  if (!posting) {
    throw new AppError('POSTING_NOT_FOUND', 'Job posting not found or not active', 404);
  }

  // Persist the new application record
  const app = await Application.create({
    userId: userOid,
    jobPostingId: postingOid,
    applicantStage,
  });
  const { companyName } = await resolvePosting(posting);

  return buildListItem(
    {
      _id: app._id as Types.ObjectId,
      applicantStage: app.applicantStage,
      userNotes: app.userNotes,
      updatedAt: app.updatedAt,
    },
    posting,
    companyName,
  );
}

/**
 * Moves an application's applicant-controlled stage.
 *
 * @param applicationId - Application ObjectId string.
 * @param userId        - Authenticated applicant's ObjectId string (ownership check).
 * @param toStage       - Target ApplicantStage value.
 * @throws {AppError} `APPLICATION_NOT_FOUND` (404) when not found or not owned.
 */
export async function updateApplicantStage(
  applicationId: string,
  userId: string,
  toStage: ApplicantStage,
): Promise<void> {
  const appOid = parseObjectId(applicationId, 'applicationId');
  const userOid = parseObjectId(userId, 'userId');

  // Ownership-checked fetch for Application
  const app = await Application.findOne({ _id: appOid, userId: userOid }).exec();
  if (!app) {
    throw new AppError('APPLICATION_NOT_FOUND', 'Application not found', 404);
  }

  app.applicantStage = toStage;
  await app.save();
}

/**
 * Sets the company-controlled recruitment stage on an application and appends a
 * StageTransitionLog entry.
 *
 * @param applicationId  - Application ObjectId string.
 * @param companyUserId  - Authenticated company user's ObjectId string (ownership check).
 * @param toStage        - Target CompanyStage value.
 * @throws {AppError} `APPLICATION_NOT_FOUND` (404) when the application does not exist.
 * @throws {AppError} `FORBIDDEN` (403) when the company does not own the linked posting.
 */
export async function updateCompanyStage(
  applicationId: string,
  companyUserId: string,
  toStage: CompanyStage,
): Promise<void> {
  const appOid = parseObjectId(applicationId, 'applicationId');
  const companyOid = parseObjectId(companyUserId, 'companyUserId');

  // Load with posting populated to check ownership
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

  // companyStage is only set after the applicant submits
  if (!app.companyStage) {
    throw new AppError(
      'FORBIDDEN',
      'Application has not been submitted to the company pipeline yet',
      403,
    );
  }
  const fromStage = app.companyStage;
  app.companyStage = toStage;
  await app.save();

  // Append a stage transition log entry
  await StageTransitionLog.create({
    applicationId: appOid,
    userId: companyOid,
    fromStage,
    toStage,
  });
}

/**
 * Persists updated free-text notes on an application.
 *
 * @param applicationId - Application ObjectId string.
 * @param userId        - Authenticated user's ObjectId string (ownership check).
 * @param userNotes     - New notes string (empty string is valid).
 * @throws {AppError} `APPLICATION_NOT_FOUND` (404) when not found or not owned.
 */
export async function updateApplicationNotes(
  applicationId: string,
  userId: string,
  userNotes: string,
): Promise<void> {
  const appOid = parseObjectId(applicationId, 'applicationId');
  const userOid = parseObjectId(userId, 'userId');

  const result = await Application.updateOne(
    { _id: appOid, userId: userOid },
    { userNotes, updatedAt: new Date() },
  ).exec();

  if (result.matchedCount === 0) {
    throw new AppError('APPLICATION_NOT_FOUND', 'Application not found', 404);
  }
}

/**
 * Submits an application to the company.
 *
 * @param applicationId - Application ObjectId string.
 * @param userId        - Authenticated user's ObjectId string (ownership check).
 * @throws {AppError} `APPLICATION_NOT_FOUND` (404) when not found or not owned.
 * @throws {AppError} `VALIDATION_ERROR` (400) when the application has already been submitted.
 */
export async function submitApplication(applicationId: string, userId: string): Promise<void> {
  const appOid = parseObjectId(applicationId, 'applicationId');
  const userOid = parseObjectId(userId, 'userId');

  const app = await Application.findOne({ _id: appOid, userId: userOid }).exec();
  if (!app) {
    throw new AppError('APPLICATION_NOT_FOUND', 'Application not found', 404);
  }

  // Guard against double-submission
  if (app.submittedAt) {
    throw new AppError('VALIDATION_ERROR', 'This application has already been submitted', 400);
  }

  // Advance applicant stage, record submission time, and set the initial company stage
  app.applicantStage = ApplicantStage.Applied;
  app.submittedAt = new Date();
  app.companyStage = CompanyStage.New;
  await app.save();
}

/**
 * Deletes an application and all of its associated documents.
 *
 * @param applicationId - Application ObjectId string.
 * @param userId        - Authenticated user's ObjectId string (ownership check).
 * @throws {AppError} `APPLICATION_NOT_FOUND` (404) when not found or not owned.
 */
export async function deleteApplication(applicationId: string, userId: string): Promise<void> {
  const appOid = parseObjectId(applicationId, 'applicationId');
  const userOid = parseObjectId(userId, 'userId');

  const result = await Application.deleteOne({ _id: appOid, userId: userOid }).exec();
  if (result.deletedCount === 0) {
    throw new AppError('APPLICATION_NOT_FOUND', 'Application not found', 404);
  }

  await ApplicationDocument.deleteMany({ applicationId: appOid }).exec();
}

/**
 * Returns all company-sent interview appointments for the applicant in one query flow.
 *
 * @param userId - Authenticated applicant user's ObjectId string.
 * @returns Array of interview invitations with application context, oldest first.
 */
export async function getUserInterviewInvitations(
  userId: string,
): Promise<InterviewInvitationItem[]> {
  const userOid = parseObjectId(userId, 'userId');
  const applications = await Application.find({ userId: userOid }).lean().exec();

  if (applications.length === 0) return [];

  const appMap = new Map(applications.map((app) => [app._id.toString(), app]));
  const appointmentDocs = await Appointment.find({
    applicationId: { $in: applications.map((app) => app._id) },
    sentAt: { $ne: null },
  })
    .sort({ startDateTime: 1 })
    .lean()
    .exec();

  if (appointmentDocs.length === 0) return [];

  const invitedApplicationIds = new Set(
    appointmentDocs.map((appointment) => appointment.applicationId.toString()),
  );
  const invitedApplications = applications.filter((app) =>
    invitedApplicationIds.has(app._id.toString()),
  );
  const postingIds = invitedApplications.map((app) => app.jobPostingId);
  const postings = await JobPosting.find({ _id: { $in: postingIds } })
    .lean()
    .exec();
  const postingMap = new Map(postings.map((posting) => [posting._id.toString(), posting]));
  const companyUserIds = postings.map((posting) => posting.companyId);

  const [profiles, companyUsers] = await Promise.all([
    CompanyProfile.find({ userId: { $in: companyUserIds } })
      .select('userId companyName')
      .lean()
      .exec(),
    User.find({ _id: { $in: companyUserIds } })
      .select('_id email')
      .lean()
      .exec(),
  ]);
  const profileMap = new Map(profiles.map((profile) => [profile.userId.toString(), profile]));
  const companyEmailMap = new Map(companyUsers.map((user) => [user._id.toString(), user.email]));

  const invitations: InterviewInvitationItem[] = [];
  for (const appointment of appointmentDocs) {
    const app = appMap.get(appointment.applicationId.toString());
    if (!app) continue;

    const posting = postingMap.get(app.jobPostingId.toString());
    if (!posting) continue;

    const companyId = posting.companyId.toString();
    const companyName = profileMap.get(companyId)?.companyName ?? 'Unknown Company';
    const companyContactEmail = companyEmailMap.get(companyId);

    invitations.push({
      application: {
        ...buildListItem(app, posting, companyName, true),
        ...(companyContactEmail !== undefined && { companyContactEmail }),
      },
      appointment: toItem(appointment),
    });
  }

  return invitations;
}
