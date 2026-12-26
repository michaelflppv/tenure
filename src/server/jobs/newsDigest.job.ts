/**
 * @fileoverview Scheduled news digest email job.
 */

import * as React from 'react';
import mongoose from 'mongoose';
import {
  ApplicantProfile,
  Application,
  JobPosting,
  CompanyProfile,
  User,
  NewsItem,
} from '../models/index.js';
import { DigestInterval, ApplicantStage } from '../types/enums.js';
import { complete } from '../adapters/groq.adapter.js';
import { sendDigestEmail } from '../adapters/email.adapter.js';
import { buildArticleSelectionPrompt } from '../prompts/articleSelection.prompt.js';
import { DigestEmail } from '../emails/DigestEmail.js';
import { extractErrorMessage } from '../utils/error.utils.js';

/** Number of days of news history included in each digest. */
const DIGEST_LOOKBACK_DAYS = 7;

/** Minimum pause (ms) between successive Groq calls inside the job to avoid bursting the rate limit. */
const GROQ_INTER_CALL_DELAY_MS = 1_500;

/** Maximum articles fetched per company before LLM selection. */
const MAX_ARTICLES_FETCHED = 20;

/** Number of top articles included in the digest per company. */
const MAX_ARTICLES_PER_COMPANY = 5;

/** Fallback article count when LLM selection fails. */
const FALLBACK_ARTICLE_COUNT = 3;

/**
 * Scored article entry returned by the Groq selection prompt.
 */
interface ScoredArticle {
  id: string;
  score: number;
}

/**
 * Uses the Groq adapter to score a pool of articles and return the IDs of
 * the top {@link MAX_ARTICLES_PER_COMPANY} most relevant ones.
 *
 * @param companyName - Company name forwarded to the prompt for context.
 * @param articles    - Pool of candidate NewsItem documents.
 * @returns Ordered array of selected article ObjectId strings (most relevant first).
 */
async function selectTopArticleIds(
  companyName: string,
  articles: Array<{ _id: mongoose.Types.ObjectId; headline: string; description?: string }>,
): Promise<string[]> {
  const fallback = articles
    .slice(0, FALLBACK_ARTICLE_COUNT)
    .map((a) => (a._id as mongoose.Types.ObjectId).toString());

  try {
    const scoringInput = articles.map((a) => ({
      id: (a._id as mongoose.Types.ObjectId).toString(),
      headline: a.headline,
      ...(a.description !== undefined ? { description: a.description } : {}),
    }));

    const prompt = buildArticleSelectionPrompt(companyName, scoringInput);
    const result = await complete(prompt);

    const parsed: unknown = JSON.parse(result.content);
    if (!Array.isArray(parsed)) return fallback;

    const scored = (parsed as ScoredArticle[])
      .filter((item) => typeof item.id === 'string' && typeof item.score === 'number')
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_ARTICLES_PER_COMPANY)
      .map((item) => item.id);

    return scored.length > 0 ? scored : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Formats today's UTC date as a readable string for the email subject line.
 */
function formatTodayUtc(): string {
  return new Date().toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Runs the news digest email job for the given frequency.
 *
 * @param frequency - Which frequency tier to process: 'daily' or 'weekly'.
 */
export async function runNewsDigestJob(frequency: DigestInterval): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    console.warn('[newsDigestJob] skipping — MongoDB not connected');
    return;
  }

  // Find all opted-in profiles for with the given frequency
  const profiles = await ApplicantProfile.find(
    { 'digestSettings.enabled': true, 'digestSettings.frequency': frequency },
    { userId: 1, digestSettings: 1, firstName: 1 },
  )
    .lean()
    .exec();

  if (profiles.length === 0) return;

  const since = new Date(Date.now() - DIGEST_LOOKBACK_DAYS * 24 * 60 * 60 * 1000);
  let successCount = 0;
  let failCount = 0;

  for (const profile of profiles) {
    try {
      // Derive company IDs from all active (non-terminal) applications
      const trackedPostingIds = (await Application.distinct('jobPostingId', {
        userId: profile.userId,
        applicantStage: { $nin: [ApplicantStage.Accepted, ApplicantStage.Rejected] },
      })) as mongoose.Types.ObjectId[];

      if (trackedPostingIds.length === 0) continue;

      const companyIds = (await JobPosting.distinct('companyId', {
        _id: { $in: trackedPostingIds },
      })) as mongoose.Types.ObjectId[];

      if (companyIds.length === 0) continue;

      // Fetch user email and display name.
      const user = await User.findById(profile.userId).select('email').lean().exec();
      if (!user?.email) continue;

      const applicantName = profile.firstName ?? 'there';

      // Build company sections with LLM-selected articles.
      const companySections: Array<{
        companyName: string;
        articles: Array<{
          headline: string;
          sourceName: string;
          externalURL: string;
          description?: string;
          publishedAt: Date;
        }>;
      }> = [];

      for (const companyUserId of companyIds) {
        const company = await CompanyProfile.findOne({ userId: companyUserId })
          .select('companyName')
          .lean()
          .exec();
        if (!company) continue;

        const articles = await NewsItem.find({
          companyId: company._id,
          fetchedAt: { $gte: since },
        })
          .sort({ publishedAt: -1 })
          .limit(MAX_ARTICLES_FETCHED)
          .lean()
          .exec();

        if (articles.length === 0) continue;

        const selectedIds = await selectTopArticleIds(company.companyName, articles);
        await new Promise<void>((resolve) => setTimeout(resolve, GROQ_INTER_CALL_DELAY_MS));
        const selectedSet = new Set(selectedIds);
        const selected = articles
          .filter((a) => selectedSet.has((a._id as mongoose.Types.ObjectId).toString()))
          .slice(0, MAX_ARTICLES_PER_COMPANY);

        if (selected.length === 0) continue;

        companySections.push({
          companyName: company.companyName,
          articles: selected.map((a) => ({
            headline: a.headline,
            sourceName: a.sourceName,
            externalURL: a.externalUrl,
            ...(a.description !== undefined ? { description: a.description } : {}),
            publishedAt: a.publishedAt,
          })),
        });
      }

      if (companySections.length === 0) continue;

      const intervalLabel = frequency === DigestInterval.Weekly ? 'Weekly' : 'Daily';
      const subject = `Your ${intervalLabel} Company News Digest — ${formatTodayUtc()}`;

      const component = React.createElement(DigestEmail, {
        applicantName,
        interval: frequency,
        companies: companySections,
      });

      await sendDigestEmail(user.email, subject, component);
      successCount++;
    } catch (err: unknown) {
      console.error('[newsDigestJob] failed to send digest', {
        userId: profile.userId,
        error: extractErrorMessage(err),
      });
      failCount++;
    }
  }

  console.log('[newsDigestJob] digest run complete', { successCount, failCount, frequency });
}
