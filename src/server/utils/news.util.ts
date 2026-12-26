/**
 * @fileoverview Provider-agnostic helpers for normalized company news articles.
 */

import type { NewsArticle } from '../types/news.types.js';

/** Subset of CompanyProfile fields used to build a provider search query. */
export interface CompanySearchProfile {
  companyName: string;
  industry?: string;
  headquarterLocation?: string;
  websiteURL?: string;
}

/**
 * Legal-form suffixes stripped before the name is used as a provider search
 * query. Ordered longest-first so multi-word forms match before sub-strings.
 */
const LEGAL_SUFFIX_PATTERN =
  /[,.]?\s*(& Co\.? KG|GmbH & Co\.|GmbH|AG|SE|S\.A\.|S\.p\.A\.|N\.V\.|B\.V\.|Ltd\.?|Llc\.?|LLC|L\.L\.C\.|Inc\.?|Corp\.?|Co\.?|PLC|plc|AB|AS|ApS|Oy|KG)\s*$/i;

/**
 * Strips common legal-entity suffixes from a company display name.
 *
 * @param companyName - Raw company display name as stored in CompanyProfile.
 * @returns Trimmed name without trailing legal-form tokens.
 */
export function normalizeCompanyNameForSearch(companyName: string): string {
  return companyName.replace(LEGAL_SUFFIX_PATTERN, '').trim();
}

/**
 * Extracts the bare registrable hostname from a URL string.
 *
 * @param websiteURL - Raw website URL stored on CompanyProfile.
 * @returns Bare hostname, or `undefined` if the value cannot be parsed.
 */
function extractDomain(websiteURL: string): string | undefined {
  try {
    const href = websiteURL.startsWith('http') ? websiteURL : `https://${websiteURL}`;
    const hostname = new URL(href).hostname.replace(/^www\./, '');
    return hostname || undefined;
  } catch {
    return undefined;
  }
}

/**
 * Builds an optimized search query from available CompanyProfile fields.
 *
 * @param profile - Available CompanyProfile fields.
 * @returns `query` for the `q=` parameter and an optional `domain` for
 *   provider-specific domain-filter parameters.
 */
export function buildProviderSearchQuery(profile: CompanySearchProfile): {
  query: string;
  domain: string | undefined;
} {
  const quotedName = `"${normalizeCompanyNameForSearch(profile.companyName)}"`;

  if (profile.websiteURL) {
    const domain = extractDomain(profile.websiteURL);
    if (domain) return { query: quotedName, domain };
  }

  if (profile.industry) {
    return { query: `${quotedName} ${profile.industry}`, domain: undefined };
  }

  if (profile.headquarterLocation) {
    return { query: `${quotedName} ${profile.headquarterLocation}`, domain: undefined };
  }

  return { query: quotedName, domain: undefined };
}

/**
 * Converts a stored news document shape into the normalized article shape used
 * by the prompt builder.
 *
 * @param doc - Stored news item data loaded from MongoDB by a service.
 * @returns Normalized article value suitable for summarization.
 */
export function mapStoredNewsItemToArticle(doc: {
  headline: string;
  sourceName: string;
  externalUrl: string;
  publishedAt: Date;
  description?: string;
  author?: string;
}): NewsArticle {
  return {
    headline: doc.headline,
    sourceName: doc.sourceName,
    externalURL: doc.externalUrl,
    publishedAt: doc.publishedAt,
    ...(doc.description && { description: doc.description }),
    ...(doc.author && { author: doc.author }),
  };
}
