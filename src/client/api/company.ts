/**
 * @fileoverview Typed API functions for public company data endpoints.
 */

import { api } from '../lib/apiClient';
import type { PublicCompanyProfile } from '@/models/auth';
import type { AiSummary, NewsListResult } from '@/models/newsItem';

/** Fetches the public profile for a company by its User id. */
export async function fetchCompanyProfile(companyId: string): Promise<PublicCompanyProfile> {
  const response = await api.get<{ data: PublicCompanyProfile }>(`/companies/${companyId}/profile`);
  return response.data;
}

/** Fetch recent news articles for a company by its User id. */
export async function fetchCompanyNews(companyId: string): Promise<NewsListResult> {
  const response = await api.get<{ data: NewsListResult }>(`/companies/${companyId}/news`);
  return response.data;
}

/** Fetch the AI-generated news summary for a company by its User id. */
export async function fetchCompanyNewsSummary(companyId: string): Promise<AiSummary> {
  const response = await api.get<{ data: AiSummary }>(`/companies/${companyId}/news/summary`);
  return response.data;
}
