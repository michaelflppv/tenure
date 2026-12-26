/**
 * @fileoverview Business logic for job posting management.
 */

import { z } from 'zod';
import { JobPosting, CompanyProfile, type IJobPosting } from '../models/index.js';
import { ContractType, JobPostingStatus, WorkArrangement, JobField, ImportSource, SeniorityLevel, SalaryPeriod } from '../types/enums.js';
import { AppError } from '../types/errors.js';
import { createJobPostingSchema, updateJobPostingSchema } from '../validation/schemas.js';
import type { LocationValue } from '../types/location.js';

/** Response object returned by create, update, and list endpoints. */
export interface JobPostingItem {
  id: string;
  title: string;
  description: string;
  location: LocationValue;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  salaryPeriod?: SalaryPeriod;
  contractType: ContractType;
  workArrangement: WorkArrangement;
  benefits: string[];
  jobField?: JobField;
  seniorityLevel?: SeniorityLevel;
  startDate?: Date;
  importSource?: ImportSource;
  status: JobPostingStatus;
  companyId: string;
  createdAt: Date;
  promotedUntil?: Date;
}

/** Detail response for GET /api/v1/job-posting/:id — adds companyName resolved from CompanyProfile. */
export interface JobPostingDetailItem extends JobPostingItem {
  companyName: string;
}

/** Request body for POST /api/v1/job-posting; companyId is appended from req.userId by the controller. */
export type CreateJobPostingInput = z.infer<typeof createJobPostingSchema> & { companyId: string };

/** Request body for PUT /api/v1/job-posting/:id; all fields optional, companyId not patchable. */
export type UpdateJobPostingInput = z.infer<typeof updateJobPostingSchema>;

/** Maps a Mongoose IJobPosting document to JobPostingItem. */
function toJobPostingItem(doc: IJobPosting): JobPostingItem {
  const item: JobPostingItem = {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description,
    location: doc.location,
    contractType: doc.contractType,
    workArrangement: doc.workArrangement,
    benefits: doc.benefits,
    status: doc.status,
    companyId: doc.companyId.toString(),
    createdAt: doc.createdAt,
  };
  if (doc.salaryMin != null) item.salaryMin = doc.salaryMin;
  if (doc.salaryMax != null) item.salaryMax = doc.salaryMax;
  if (doc.currency) item.currency = doc.currency;
  if (doc.salaryPeriod) item.salaryPeriod = doc.salaryPeriod;
  if (doc.jobField) item.jobField = doc.jobField;
  if (doc.seniorityLevel) item.seniorityLevel = doc.seniorityLevel;
  if (doc.importSource) item.importSource = doc.importSource;
  if (doc.startDate) item.startDate = doc.startDate;
  if (doc.promotedUntil) item.promotedUntil = doc.promotedUntil;
  return item;
}

// Service functions

/**
 * Creates a new job posting.
 *
 * @param input - Validated request body plus companyId from the auth token.
 * @returns The newly created {@link JobPostingItem}.
 */
export async function createJobPosting(input: CreateJobPostingInput): Promise<JobPostingItem> {
  const data: Record<string, unknown> = {
    ...input,
    status: JobPostingStatus.Draft,
  };
  if (input.startDate) {
    data.startDate = new Date(input.startDate);
  }
  const doc = await JobPosting.create(data);
  return toJobPostingItem(doc);
}

/**
 * Retrieves a single job posting by its document ID.
 *
 * If `requestingUserId` is provided and matches the posting's owner, any status
 * is returned. Otherwise only postings with `status === 'Active'` are visible.
 *
 * @param id               - The MongoDB ObjectId of the job posting.
 * @param requestingUserId - Optional user ID for ownership-aware access control.
 * @returns The matching {@link IJobPosting} document.
 * @throws {AppError} `POSTING_NOT_FOUND` (404) when no posting matches.
 */
async function getJobPostingById(id: string, requestingUserId?: string): Promise<IJobPosting> {
  const posting = await JobPosting.findOne({ _id: id });
  if (!posting) {
    throw new AppError('POSTING_NOT_FOUND', 'Job posting not found', 404);
  }
  const isOwner = requestingUserId != null && posting.companyId.toString() === requestingUserId;
  if (!isOwner && posting.status !== JobPostingStatus.Active) {
    throw new AppError('POSTING_NOT_FOUND', 'Job posting not found', 404);
  }
  return posting;
}

/**
 * Returns job postings owned by a specific company.
 *
 * If `requestingUserId` matches the company owner, all statuses are returned.
 * Otherwise only postings with status Active are included.
 *
 * @param companyId        - The MongoDB ObjectId of the company user.
 * @param requestingUserId - Optional user ID for ownership-aware access control.
 * @returns Array of {@link JobPostingItem} objects.
 */
export async function getCompanyJobPostings(
  companyId: string,
  requestingUserId?: string,
): Promise<JobPostingItem[]> {
  const filter: Record<string, unknown> = { companyId };
  const isOwner = requestingUserId != null && companyId === requestingUserId;
  if (!isOwner) {
    filter.status = JobPostingStatus.Active;
  }
  const docs = await JobPosting.find(filter);
  return docs.map(toJobPostingItem);
}

/**
 * Returns the full detail for a single job posting enriched with the company
 * name resolved from {@link CompanyProfile}.
 *
 * @param id               - The MongoDB ObjectId of the job posting.
 * @param requestingUserId - Optional user ID for ownership-aware access control.
 * @returns A plain {@link JobPostingDetailItem} object (no Mongoose document).
 * @throws {AppError} POSTING_NOT_FOUND (404) when no posting matches.
 */
export async function getJobPostingDetail(
  id: string,
  requestingUserId?: string,
): Promise<JobPostingDetailItem> {
  const posting = await getJobPostingById(id, requestingUserId);
  const company = await CompanyProfile.findOne({ userId: posting.companyId })
    .select('companyName')
    .lean()
    .exec();
  const companyName = company?.companyName ?? 'Unknown Company';
  return {
    ...toJobPostingItem(posting),
    companyName,
  };
}

/**
 * Updates an existing job posting after verifying ownership.
 *
 * @param id        - The MongoDB ObjectId of the posting to update.
 * @param companyId - The authenticated company's user ID (for ownership check).
 * @param input     - Partial job posting fields to update.
 * @returns The updated {@link JobPostingItem}.
 * @throws {AppError} `POSTING_NOT_FOUND` (404) or `FORBIDDEN` (403).
 */
export async function updateJobPosting(
  id: string,
  companyId: string,
  input: UpdateJobPostingInput,
): Promise<JobPostingItem> {
  const posting = await JobPosting.findOne({ _id: id });
  if (!posting) {
    throw new AppError('POSTING_NOT_FOUND', 'Job posting not found', 404);
  }
  if (posting.companyId.toString() !== companyId) {
    throw new AppError('FORBIDDEN', 'You can only update your own job postings', 403);
  }

  const data: Record<string, unknown> = { ...input };
  if (input.startDate) {
    data.startDate = new Date(input.startDate);
  }

  Object.assign(posting, data);
  const saved = await posting.save();
  return toJobPostingItem(saved);
}

/**
 * Soft-deletes a job posting by setting its status to Closed after verifying ownership.
 *
 * @param id        - The MongoDB ObjectId of the posting to delete.
 * @param companyId - The authenticated company's user ID (for ownership check).
 * @throws {AppError} `POSTING_NOT_FOUND` (404) or `FORBIDDEN` (403).
 */
export async function deleteJobPosting(id: string, companyId: string): Promise<void> {
  const posting = await JobPosting.findOne({ _id: id });
  if (!posting) {
    throw new AppError('POSTING_NOT_FOUND', 'Job posting not found', 404);
  }
  if (posting.companyId.toString() !== companyId) {
    throw new AppError('FORBIDDEN', 'You can only delete your own job postings', 403);
  }

  posting.status = JobPostingStatus.Closed;
  await posting.save();
}
