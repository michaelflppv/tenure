import { useQuery } from '@tanstack/react-query';
import {
  fetchGeographicDemand,
  fetchCategoryDemand,
  fetchCompanyFunnel,
  fetchCompanyKpi,
  fetchPostingPerformance,
  fetchApplicationTrend,
  fetchWorkModePreference,
  fetchPostingWorkMode,
  fetchPostingDrillDown,
} from '../api/analytics';

export function useCompanyKpi(companyId: string, period: string) {
  return useQuery({
    queryKey: ['analytics', 'kpi', companyId, period],
    queryFn: () => fetchCompanyKpi(companyId,period),
    enabled: !!companyId,
    staleTime: 1000 * 60 * 5,
  });
}

export function useCompanyFunnel(companyId: string, period: string) {
  return useQuery({
    queryKey: ['analytics', 'funnel', companyId, period],
    queryFn: () => fetchCompanyFunnel(companyId, period),
    enabled: !!companyId,
    staleTime: 1000 * 60 * 5,
  });
}

export function usePostingPerformance(companyId: string, period: string) {
  return useQuery({
    queryKey: ['analytics', 'postings', companyId, period],
    queryFn: () => fetchPostingPerformance(companyId, period),
    enabled: !!companyId,
    staleTime: 1000 * 60 * 5,
  });
}

export function useGeographicDemand(companyId: string, period: string) {
  return useQuery({
    queryKey: ['analytics', 'demand', 'geographic', companyId, period],
    queryFn: () => fetchGeographicDemand(companyId, period),
    enabled: !!companyId,
    staleTime: 1000 * 60 * 5,
  });
}

export function useCategoryDemand(companyId: string, period: string) {
  return useQuery({
    queryKey: ['analytics', 'demand', 'category', companyId, period],
    queryFn: () => fetchCategoryDemand(companyId, period),
    enabled: !!companyId,
    staleTime: 1000 * 60 * 5,
  });
}

export function useApplicationTrend(companyId: string, period: string) {
  return useQuery({
    queryKey: ['analytics', 'trend', companyId, period],
    queryFn: () => fetchApplicationTrend(companyId, period),
    enabled: !!companyId,
    staleTime: 1000 * 60 * 5,
  });
}

export function useWorkModePreference(companyId: string, period: string) {
  return useQuery({
    queryKey: ['analytics', 'work-mode', companyId, period],
    queryFn: () => fetchWorkModePreference(companyId, period),
    enabled: !!companyId,
    staleTime: 1000 * 60 * 5,
  });
}

export function usePostingWorkMode(companyId: string, postingId: string | null, period: string) {
  return useQuery({
    queryKey: ['analytics', 'posting-work-mode', companyId, postingId, period],
    queryFn: () => fetchPostingWorkMode(companyId, postingId!, period),
    enabled: !!companyId && !!postingId,
    staleTime: 1000 * 60 * 5,
  });
}

export function usePostingDrillDown(companyId: string, postingId: string | null, period: string) {
  return useQuery({
    queryKey: ['analytics', 'drill-down', companyId, postingId, period],
    queryFn: () => fetchPostingDrillDown(companyId, postingId!, period),
    enabled: !!companyId && !!postingId,
    staleTime: 1000 * 60 * 5,
  });
}
