/**
 * @fileoverview Provider orchestration for company news.
 *
 * Owns the decision of how to aggregate and deduplicate results across
 * providers.
 */

import { fetchGoogleNewsRssArticles } from '../../adapters/googleNewsRss.adapter.js';
import { fetchNewsdataArticles } from '../../adapters/newsdata.adapter.js';
import { config } from '../../config.js';
import { AppError } from '../../types/errors.js';
import type { NewsArticle } from '../../types/news.types.js';
import { buildProviderSearchQuery, type CompanySearchProfile } from '../../utils/news.util.js';

/**
 * Fetches and aggregates news articles for a company from all configured
 * providers concurrently. Uses available profile fields to build the most
 * precise query possible; falls back gracefully to the quoted company name
 * when optional fields are absent.
 *
 * @param profile - CompanyProfile fields available for query construction.
 * @returns Deduplicated normalized articles from all successful providers.
 * @throws {AppError} `EXTERNAL_API_ERROR` if every configured provider fails.
 */
export async function fetchNewsForCompany(profile: CompanySearchProfile): Promise<NewsArticle[]> {
  const { query, domain } = buildProviderSearchQuery(profile);
  const googleQuery = query;

  const providerCalls: Array<Promise<NewsArticle[]>> = [];
  if (config.newsdataApiKey) {
    providerCalls.push(fetchNewsdataArticles(query, domain));
  }
  providerCalls.push(fetchGoogleNewsRssArticles(googleQuery));

  const results = await Promise.allSettled(providerCalls);
  const articles: NewsArticle[] = [];
  const seenUrls = new Set<string>();
  let anySucceeded = false;

  for (const result of results) {
    if (result.status === 'rejected') continue;
    anySucceeded = true;
    for (const article of result.value) {
      if (!seenUrls.has(article.externalURL)) {
        seenUrls.add(article.externalURL);
        articles.push(article);
      }
    }
  }

  if (!anySucceeded) {
    throw new AppError(
      'EXTERNAL_API_ERROR',
      'Failed to fetch news for company: all providers failed',
      502,
    );
  }

  return articles;
}
