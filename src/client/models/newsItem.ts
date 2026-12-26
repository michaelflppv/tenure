export interface NewsItem {
  id?: string;
  companyId?: string;
  headline: string;
  sourceName: string;
  externalURL: string;
  publishedAt?: string;
  fetchedAt?: string;
}

export interface AiSummary {
  summary: string | null;
  generatedAt: string;
}

/** Company news list response — capped to the Free-tier limit for non-Premium Applicants. */
export interface NewsListResult {
  articles: NewsItem[];
  totalCount: number;
  isLimited: boolean;
}
