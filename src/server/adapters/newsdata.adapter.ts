/**
 * @fileoverview Adapter for retrieving company news from NewsData.io.
 *
 * Isolates NewsData.io authentication, query parameters, response fields, and
 * upstream failure modes from the news service. The adapter performs a single
 * provider request for a company name and maps valid provider results into
 * normalized {@link NewsArticle} values.
 */

import { config } from '../config.js';
import { AppError } from '../types/errors.js';
import { type NewsArticle } from '../types/news.types.js';
import { parseDateSafe } from '../utils/date.utils.js';
import { extractErrorMessage } from '../utils/error.utils.js';

/** Maximum duration allowed for a single NewsData.io request. */
const REQUEST_TIMEOUT_MS = 5_000;

/** Provider article shape returned by NewsData.io. */
interface NewsdataArticle {
  title: string | null;
  source_id: string;
  link: string | null;
  description?: string | null;
  creator?: string | string[] | null;
  pubDate?: string | null;
}

/** Provider response envelope returned by NewsData.io. */
interface NewsdataResponse {
  results?: NewsdataArticle[];
}

/**
 * Converts NewsData.io's flexible creator field into a single author string for
 * the internal article representation.
 *
 * @param creator - Provider creator value, which may be a string, an array, or null.
 * @returns A non-empty author string when one is available.
 */
function mapAuthor(creator: NewsdataArticle['creator']): string | undefined {
  if (Array.isArray(creator)) {
    const joined = creator.filter(Boolean).join(', ');
    return joined || undefined;
  }
  if (typeof creator === 'string' && creator.trim()) {
    return creator.trim();
  }
  return undefined;
}

/**
 * Maps a validated NewsData.io article into the internal article interface.
 *
 * @param article - Provider article with non-null title and link.
 * @returns Internal normalized article.
 */
function mapArticle(article: NewsdataArticle & { title: string; link: string }): NewsArticle {
  const author = mapAuthor(article.creator);
  return {
    headline: article.title,
    sourceName: article.source_id,
    externalURL: article.link,
    publishedAt: parseDateSafe(article.pubDate),
    ...(article.description ? { description: article.description } : {}),
    ...(author ? { author } : {}),
  };
}

/**
 * Retrieves company news articles from NewsData.io and maps the JSON response
 * into the internal article interface.
 *
 * @param query  - Search query string containing company profile attributes
 * @param domain - Optional bare hostname for the `domain=` filter; narrows
 *   results to articles sourced from the company's own website when available.
 * @returns Normalized article collection from the NewsData.io response.
 * @throws {AppError} `EXTERNAL_API_ERROR` with HTTP 502 for network, timeout,
 * non-2xx, malformed, or otherwise unusable provider responses.
 */
export async function fetchNewsdataArticles(
  query: string,
  domain?: string,
): Promise<NewsArticle[]> {
  const url =
    `https://newsdata.io/api/1/news` +
    `?apikey=${encodeURIComponent(config.newsdataApiKey)}` +
    `&q=${encodeURIComponent(query)}` +
    `&language=en` +
    (domain ? `&domain=${encodeURIComponent(domain)}` : '');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(url, { signal: controller.signal });
  } catch (err: unknown) {
    const message = extractErrorMessage(err);
    throw new AppError('EXTERNAL_API_ERROR', `NewsData.io request failed: ${message}`, 502);
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    throw new AppError('EXTERNAL_API_ERROR', `NewsData.io returned HTTP ${response.status}`, 502);
  }

  let parsed: NewsdataResponse;
  try {
    parsed = (await response.json()) as NewsdataResponse;
  } catch (err: unknown) {
    const message = extractErrorMessage(err);
    throw new AppError('EXTERNAL_API_ERROR', `NewsData.io returned invalid JSON: ${message}`, 502);
  }

  const results = Array.isArray(parsed.results) ? parsed.results : [];
  return results
    .filter((article): article is NewsdataArticle & { title: string; link: string } => {
      return typeof article.title === 'string' && typeof article.link === 'string';
    })
    .map(mapArticle);
}
