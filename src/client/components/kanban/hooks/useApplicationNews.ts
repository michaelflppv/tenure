import { useQuery } from '@tanstack/react-query';
import { fetchApplicationNews, fetchApplicationNewsSummary } from '@/api/application.ts';

/** Fetches the company news articles for the application's associated company. */
export function useApplicationNews(applicationId: string | null) {
  return useQuery({
    queryKey: ['applications', 'news', applicationId],
    queryFn: () => fetchApplicationNews(applicationId!),
    enabled: !!applicationId,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Fetches the AI-generated news summary for the application's associated company.
 *
 * @param applicationId - The application whose company summary should be fetched, or null.
 * @param isPremiumActive - Whether the current user has an active Premium subscription. The
 *   `/news/summary` endpoint 403s for non-Premium Applicants, so the query is disabled entirely
 *   for Free users rather than firing a request that is guaranteed to fail.
 */
export function useApplicationNewsSummary(
  applicationId: string | null,
  isPremiumActive: boolean = true,
) {
  return useQuery({
    queryKey: ['applications', 'news-summary', applicationId],
    queryFn: () => fetchApplicationNewsSummary(applicationId!),
    enabled: !!applicationId && isPremiumActive,
    staleTime: 1000 * 60 * 10,
  });
}
