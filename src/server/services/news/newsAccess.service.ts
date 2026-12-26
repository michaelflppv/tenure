/**
 * @fileoverview Application-scoped gateway for company news and AI summaries.
 */

import { Types } from 'mongoose';
import { Application, CompanyProfile, JobPosting, type ISubscription } from '../../models/index.js';
import { AppError } from '../../types/errors.js';
import type { NewsArticle } from '../../types/news.types.js';
import { parseObjectId } from '../../utils/db.js';
import { assertApplicationOwnership } from '../../utils/application.js';
import { findNewsArticles } from './newsItem.service.js';
import { getCompanyNewsSummary } from './newsSummary.service.js';
import { isPremiumActive } from '../subscription.service.js';
import { config } from '../../config.js';

interface ApplicationCompanyContext {
  companyId: Types.ObjectId;
  companyName: string;
}

/** News list response shape enriched with Free-tier limiting metadata. */
export interface NewsListResult {
  /** Articles visible to the caller (sliced to the Free-tier cap when applicable). */
  articles: NewsArticle[];
  /** Total number of articles available before any Free-tier slicing. */
  totalCount: number;
  /** Whether the returned `articles` were truncated due to a Free-tier cap. */
  isLimited: boolean;
}

/**
 * Applies the Free-tier news count cap for a requesting Applicant.
 *
 * Premium Applicants receive every article unsliced. Free Applicants receive
 * at most `config.freeTierNewsLimit` articles, with `isLimited` set when the
 * full list was longer than the cap.
 *
 * @param subscription - The caller's already-fetched subscription document, or
 *                        `null` if none exists yet (treated as Free-tier)
 *                        (attached to `req.subscription` by `attachSubscription()`).
 * @param articles      - Full, unsliced list of normalized news articles.
 * @returns The (possibly sliced) articles alongside the original total count.
 */
function applyFreeTierNewsLimit(
  subscription: ISubscription | null,
  articles: NewsArticle[],
): NewsListResult {
  if (isPremiumActive(subscription)) {
    return { articles, totalCount: articles.length, isLimited: false };
  }

  const totalCount = articles.length;
  const limited = articles.slice(0, config.freeTierNewsLimit);
  return { articles: limited, totalCount, isLimited: totalCount > config.freeTierNewsLimit };
}

/**
 * Resolves an applicant-owned application to the company profile behind its
 * tracked platform job posting.
 *
 * @param userId        - Authenticated applicant User ObjectId string.
 * @param applicationId - Application ObjectId string from the route parameter.
 * @returns Company context needed for news and summary lookups.
 * @throws {AppError} APPLICATION_NOT_FOUND | POSTING_NOT_FOUND | PROFILE_NOT_FOUND
 */
export async function resolveApplicationCompanyContext(
  userId: string,
  applicationId: string,
): Promise<ApplicationCompanyContext> {
  const appOid = parseObjectId(applicationId, 'applicationId');
  const userOid = parseObjectId(userId, 'userId');

  await assertApplicationOwnership(appOid, userOid);

  const application = await Application.findById(appOid).select('jobPostingId').lean().exec();
  const jobPosting = await JobPosting.findById(application!.jobPostingId).exec();
  if (!jobPosting) {
    throw new AppError('POSTING_NOT_FOUND', 'Job posting not found', 404);
  }

  const companyProfile = await CompanyProfile.findOne({ userId: jobPosting.companyId }).exec();
  if (!companyProfile) {
    throw new AppError('PROFILE_NOT_FOUND', 'Company profile not found', 404);
  }

  return {
    companyId: companyProfile._id as Types.ObjectId,
    companyName: companyProfile.companyName,
  };
}

/**
 * Returns company news articles for an applicant's tracked platform application.
 * Articles are served from the database; the scheduled refresh job keeps them current.
 * Non-Premium Applicants receive at most `config.freeTierNewsLimit` articles.
 *
 * @param userId        - Authenticated applicant User ObjectId string.
 * @param applicationId - Application ObjectId string from the route parameter.
 * @param subscription  - The caller's already-fetched subscription document, or
 *                         `null` if none exists yet (treated as Free-tier)
 *                         (attached to `req.subscription` by `attachSubscription()`).
 * @returns Normalized company-news articles within the retention window.
 */
export async function getApplicationNews(
  userId: string,
  applicationId: string,
  subscription: ISubscription | null,
): Promise<NewsListResult> {
  const ctx = await resolveApplicationCompanyContext(userId, applicationId);
  const articles = await findNewsArticles(ctx.companyId);
  return applyFreeTierNewsLimit(subscription, articles);
}

/**
 * Returns the company-news AI summary for an applicant's tracked platform
 * application.
 *
 * @param userId        - Authenticated applicant User ObjectId string.
 * @param applicationId - Application ObjectId string from the route parameter.
 * @returns Persisted summary text, or null when no summary has been generated yet.
 */
export async function getApplicationNewsSummary(
  userId: string,
  applicationId: string,
): Promise<{ summary: string | null }> {
  const ctx = await resolveApplicationCompanyContext(userId, applicationId);
  return getCompanyNewsSummary(ctx.companyId);
}

/**
 * Returns company news articles for a company. Used by the job search panel
 * where no applicationId exists yet. Non-Premium Applicants receive at most
 * `config.freeTierNewsLimit` articles.
 *
 * @param companyUserId - Company User ObjectId string (jobPosting.companyId).
 * @param subscription  - The caller's already-fetched subscription document, or
 *                         `null` if none exists yet (treated as Free-tier)
 *                         (attached to `req.subscription` by `attachSubscription()`).
 * @param options
 * @param options.bypassFreeTierLimit - When true, returns every article unsliced
 *                         regardless of subscription tier. Set for the owning
 *                         company, which always sees its full news history.
 * @returns Normalized news articles within the retention window, capped for Free-tier callers.
 * @throws {AppError} PROFILE_NOT_FOUND when no CompanyProfile matches the id.
 */
export async function getNewsByCompanyUserId(
  companyUserId: string,
  subscription: ISubscription | null,
  options: { bypassFreeTierLimit?: boolean } = {},
): Promise<NewsListResult> {
  const profile = await CompanyProfile.findOne({ userId: companyUserId }).exec();
  if (!profile) {
    throw new AppError('PROFILE_NOT_FOUND', 'Company profile not found', 404);
  }
  const articles = await findNewsArticles(profile._id as Types.ObjectId);
  if (options.bypassFreeTierLimit) {
    return { articles, totalCount: articles.length, isLimited: false };
  }
  return applyFreeTierNewsLimit(subscription, articles);
}

/**
 * Returns the AI news summary for a company.
 *
 * @param companyUserId - Company User ObjectId string (jobPosting.companyId).
 * @returns Persisted summary text, or null when none has been generated yet.
 * @throws {AppError} PROFILE_NOT_FOUND when no CompanyProfile matches the id.
 */
export async function getSummaryByCompanyUserId(
  companyUserId: string,
): Promise<{ summary: string | null }> {
  const profile = await CompanyProfile.findOne({ userId: companyUserId }).exec();
  if (!profile) {
    throw new AppError('PROFILE_NOT_FOUND', 'Company profile not found', 404);
  }
  return getCompanyNewsSummary(profile._id as Types.ObjectId);
}
