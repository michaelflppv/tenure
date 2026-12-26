/**
 * @fileoverview AI summary generation and persistence for company news.
 */

import { Types } from 'mongoose';
import { complete } from '../../adapters/groq.adapter.js';
import { AiSummary } from '../../models/aiSummary.model.js';
import { buildNewsSummaryPrompt } from '../../prompts/index.js';
import type { NewsArticle } from '../../types/news.types.js';

/**
 * Maximum number of latest articles fed into a single summary prompt. Caps the
 * per-call token cost so summaries stay well within the Groq daily budget.
 */
const SUMMARY_ARTICLE_LIMIT = 10;

/**
 * Minimum age an existing summary must reach before it becomes eligible for
 * regeneration. Acts as a freshness guard so summaries are not re-generated on
 * every server startup or on frequent refresh cycles, capping Groq usage to at
 * most one regeneration per company per window.
 */
const SUMMARY_FRESHNESS_MS = 24 * 60 * 60 * 1000;

/**
 * Returns the persisted AiSummary text for a company.
 *
 * @param companyId - CompanyProfile ObjectId used as the AiSummary key.
 */
export async function getCompanyNewsSummary(
  companyId: Types.ObjectId,
): Promise<{ summary: string | null }> {
  const doc = await AiSummary.findOne({ companyId }).exec();
  return { summary: doc?.summary ?? null };
}

/**
 * Regenerates and upserts the AI summary for a company from the supplied
 * articles, unless a sufficiently recent summary already exists.
 *
 * A freshness guard short-circuits the token-costing Groq completion when a
 * summary was generated within {@link SUMMARY_FRESHNESS_MS}. This prevents
 * redundant regeneration on every server startup and on frequent refresh
 * cycles, while still allowing the summary to be rebuilt once it ages past the
 * window.
 *
 * @param companyId   - CompanyProfile ObjectId used as the AiSummary key.
 * @param companyName - Company display name used for prompt building.
 * @param articles    - Current article set, ordered latest-first; only the
 *   newest {@link SUMMARY_ARTICLE_LIMIT} are summarized.
 * @returns `true` when a new summary was generated and persisted; `false` when
 *   generation was skipped because there were no articles or an existing
 *   summary is still within the freshness window.
 * @throws {AppError} `EXTERNAL_API_ERROR` if the Groq completion call fails.
 */
export async function refreshCompanyNewsSummary(
  companyId: Types.ObjectId,
  companyName: string,
  articles: NewsArticle[],
): Promise<boolean> {
  if (articles.length === 0) return false;

  // Freshness checkup: skip regeneration when a recent summary already exists,
  // so restarts and frequent refresh cycles do not re-summarize needlessly.
  const existing = await AiSummary.findOne({ companyId }).select('generatedAt').lean().exec();
  if (existing && Date.now() - existing.generatedAt.getTime() < SUMMARY_FRESHNESS_MS) {
    return false;
  }

  const latest = articles.slice(0, SUMMARY_ARTICLE_LIMIT);
  const prompt = buildNewsSummaryPrompt(companyName, latest);
  const result = await complete(prompt);

  await AiSummary.updateOne(
    { companyId },
    { $set: { summary: result.content, generatedAt: new Date() } },
    { upsert: true },
  ).exec();

  return true;
}
