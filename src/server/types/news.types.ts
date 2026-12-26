/**
 * @fileoverview Internal news article types shared by provider adapters and services.
 *
 * Multiple external news providers expose incompatible payloads. These types
 * define the normalized boundary that adapters map into and that services,
 * caches, and prompt builders consume.
 */

/**
 * Normalized company news article used internally after provider mapping.
 */
export interface NewsArticle {
  /** Article headline as displayed to applicants. */
  headline: string;
  /** Human-readable provider/source name. */
  sourceName: string;
  /** Canonical URL used for applicant navigation and deduplication. */
  externalURL: string;
  /** Optional plain-text article description or snippet. */
  description?: string;
  /** Optional author or creator name when supplied by the provider. */
  author?: string;
  /** Publication timestamp, or epoch when the provider omits a valid date. */
  publishedAt: Date;
}
