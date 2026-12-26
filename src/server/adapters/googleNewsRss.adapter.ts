/**
 * @fileoverview Adapter for retrieving company news from Google News RSS.
 *
 * Isolates Google News' RSS-specific URL construction, XML parsing, feed
 * cleanup, and upstream failure handling from the news service. The adapter
 * performs a single RSS request for a company name and maps valid feed items
 * into {@link NewsArticle} values.
 */

import { XMLParser } from 'fast-xml-parser';
import { config } from '../config.js';
import { AppError } from '../types/errors.js';
import { type NewsArticle } from '../types/news.types.js';
import { parseDateSafe } from '../utils/date.utils.js';
import { extractErrorMessage } from '../utils/error.utils.js';

/** Maximum duration allowed for a single Google News RSS request. */
const REQUEST_TIMEOUT_MS = 5_000;

/** Provider RSS item shape after XML parsing. */
interface RssItem {
  title?: string;
  link?: string;
  source?: string;
  description?: string;
  pubDate?: string;
}

/** Provider RSS document shape needed to reach article items. */
interface RssDocument {
  rss?: {
    channel?: {
      // Single item is returned as an object, multiple items as an array.
      item?: RssItem | RssItem[];
    };
  };
}

/** XML parser configured once because RSS parsing is stateless. */
const rssParser = new XMLParser();

/**
 * Converts an RSS description fragment into plain text suitable for internal
 * storage and prompt construction.
 *
 * @param raw - Raw RSS description content.
 * @returns Plain-text description with tags removed and whitespace collapsed.
 */
function stripHtml(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Parses a Google News RSS response body into normalized internal articles.
 *
 * @param xml - Raw RSS XML response body.
 * @returns Mapped articles with invalid or incomplete feed items omitted.
 */
function parseRssItems(xml: string): NewsArticle[] {
  const doc = rssParser.parse(xml) as RssDocument;
  const raw = doc.rss?.channel?.item ?? [];
  const items: RssItem[] = Array.isArray(raw) ? raw : [raw];

  return items.flatMap((item) => {
    const rawTitle = item.title?.trim() ?? '';
    const link = item.link?.trim() ?? '';
    const sourceName = item.source?.trim() ?? '';

    if (!rawTitle || !link || !sourceName) return [];

    const rawDescription = stripHtml(item.description ?? '');

    return [
      {
        headline: rawTitle,
        sourceName,
        externalURL: link,
        publishedAt: parseDateSafe(item.pubDate),
        ...(rawDescription ? { description: rawDescription } : {}),
      },
    ];
  });
}

/**
 * Retrieves company news articles from Google News RSS and maps the XML feed
 * response into the internal article interface.
 *
 * @param query - Pre-built search query containing company profile attributes
 * @returns Normalized article collection from the RSS response.
 * @throws {AppError} `EXTERNAL_API_ERROR` with HTTP 502 for network, timeout,
 * non-2xx, malformed, or otherwise unusable provider responses.
 */
export async function fetchGoogleNewsRssArticles(query: string): Promise<NewsArticle[]> {
  const url =
    `${config.googleNewsRssBase}/search` +
    `?q=${encodeURIComponent(query)}` +
    `&hl=en-US&gl=US&ceid=US:en`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(url, { signal: controller.signal });
  } catch (err: unknown) {
    const message = extractErrorMessage(err);
    throw new AppError('EXTERNAL_API_ERROR', `Google News RSS request failed: ${message}`, 502);
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    throw new AppError(
      'EXTERNAL_API_ERROR',
      `Google News RSS returned HTTP ${response.status}`,
      502,
    );
  }

  let body: string;
  try {
    body = await response.text();
  } catch (err: unknown) {
    const message = extractErrorMessage(err);
    throw new AppError(
      'EXTERNAL_API_ERROR',
      `Google News RSS response read failed: ${message}`,
      502,
    );
  }

  if (!body.trim()) {
    throw new AppError('EXTERNAL_API_ERROR', 'Google News RSS returned an empty response', 502);
  }

  try {
    return parseRssItems(body);
  } catch (err: unknown) {
    const message = extractErrorMessage(err);
    throw new AppError(
      'EXTERNAL_API_ERROR',
      `Google News RSS returned invalid XML: ${message}`,
      502,
    );
  }
}
