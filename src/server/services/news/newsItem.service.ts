/**
 * @fileoverview Data-access operations scoped exclusively to the NewsItem collection.
 *
 * All Mongoose reads and writes against NewsItem are centralized here.
 */

import { Types } from 'mongoose';
import { NewsItem, type INewsItem } from '../../models/index.js';
import type { NewsArticle } from '../../types/news.types.js';
import { mapStoredNewsItemToArticle } from '../../utils/news.util.js';

/** Articles older than this are deleted by the scheduled refresh job. */
export const NEWS_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Returns normalized news articles for a company within the retention window,
 * capped to the ten most recently published items.
 *
 * @param companyId - CompanyProfile ObjectId to query against.
 */
export async function findNewsArticles(companyId: Types.ObjectId | string): Promise<NewsArticle[]> {
  const retentionCutoff = new Date(Date.now() - NEWS_RETENTION_MS);
  const docs = await NewsItem.find({ companyId, fetchedAt: { $gte: retentionCutoff } })
    .sort({ publishedAt: -1, fetchedAt: -1 })
    .limit(20)
    .lean()
    .exec();
  return docs.map(mapStoredNewsItemToArticle);
}

/**
 * Upserts a batch of normalized news articles into the NewsItem collection.
 *
 * All articles in the batch share a single fetchedAt timestamp so that
 * freshness queries treat them as an atomic fetch.
 *
 * @param companyId - CompanyProfile ObjectId these articles belong to.
 * @param articles  - Normalized articles returned by provider adapters.
 * @returns Count of newly inserted articles (upsertedCount from bulkWrite).
 */
export async function persistNewsItems(
  companyId: Types.ObjectId | string,
  articles: NewsArticle[],
): Promise<number> {
  if (articles.length === 0) return 0;

  const companyObjectId =
    companyId instanceof Types.ObjectId ? companyId : new Types.ObjectId(String(companyId));
  const fetchedAt = new Date();

  const ops = articles.map((article) => {
    const $set: Partial<INewsItem> = {
      headline: article.headline,
      sourceName: article.sourceName,
      publishedAt: article.publishedAt,
      fetchedAt,
    };
    if (article.description !== undefined) $set.description = article.description;
    if (article.author !== undefined) $set.author = article.author;

    return {
      updateOne: {
        filter: { companyId: companyObjectId, externalUrl: article.externalURL },
        update: {
          $set,
          $setOnInsert: { companyId: companyObjectId, externalUrl: article.externalURL },
        },
        upsert: true,
      },
    };
  });

  const result = await NewsItem.bulkWrite(ops, { ordered: false });
  return result.upsertedCount;
}

/**
 * Deletes all NewsItems for a company that were fetched before the given cutoff.
 * Called by the scheduled refresh job to enforce the retention window.
 *
 * @param companyId  - CompanyProfile ObjectId to scope the deletion.
 * @param olderThan  - Delete articles with fetchedAt strictly before this date.
 */
export async function deleteOldNewsItems(
  companyId: Types.ObjectId | string,
  olderThan: Date,
): Promise<void> {
  await NewsItem.deleteMany({ companyId, fetchedAt: { $lt: olderThan } }).exec();
}
