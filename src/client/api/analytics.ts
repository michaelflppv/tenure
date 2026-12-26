import { api } from '../lib/apiClient';

export interface CompanyKpiFull {
  totalTracked: number;
  totalViews: number;
  viewToTrack: number;
  viewToApply: number;
  medianDaysToApply: number;
  topCategory: string;
}

export interface CompanyFunnelData {
  saved: number;
  applied: number;
  interview: number;
  offer: number;
  trackToApply: number;
  applyToInterview: number;
  interviewToOffer: number;
}

export interface PostingPerformanceItem {
  postingId: string;
  title: string;
  views: number;
  tracked: number;
  applied: number;
  viewToTrack: number;
  viewToApply: number;
  avgDaysToApply: number;
}

export interface GeographicDemandItem {
  label: string;
  count: number;
  rate: number;
}

export interface CategoryDemandItem {
  label: string;
  count: number;
  rate: number;
}

export async function fetchCompanyKpi(companyId: string, period: string): Promise<CompanyKpiFull> {
  const response = await api.get<{ data: CompanyKpiFull }>(
    `/companies/${companyId}/analytics/kpi?period=${period}`,
  );
  return response.data;
}

export async function fetchCompanyFunnel(companyId: string, period: string): Promise<CompanyFunnelData> {
  const response = await api.get<{ data: CompanyFunnelData }>(
    `/companies/${companyId}/analytics/funnel?period=${period}`,
  );
  return response.data;
}

export interface TrendPoint {
  date: string;
  count: number;
}

export async function fetchApplicationTrend(companyId: string, period: string): Promise<TrendPoint[]> {
  const response = await api.get<{ data: TrendPoint[] }>(
    `/companies/${companyId}/analytics/trend?period=${period}`,
  );
  return response.data;
}

export async function fetchPostingPerformance(companyId: string, period: string): Promise<PostingPerformanceItem[]> {
  const response = await api.get<{ data: PostingPerformanceItem[] }>(
    `/companies/${companyId}/analytics/postings?period=${period}`,
  );
  return response.data;
}

export async function fetchGeographicDemand(
  companyId: string,
  period: string,
): Promise<GeographicDemandItem[]> {
  const response = await api.get<{ data: GeographicDemandItem[] }>(
    `/companies/${companyId}/analytics/demand/geographic?period=${period}`,
  );
  return response.data;
}

export async function fetchCategoryDemand(
  companyId: string,
  period: string,
): Promise<CategoryDemandItem[]> {
  const response = await api.get<{ data: CategoryDemandItem[] }>(
    `/companies/${companyId}/analytics/demand/category?period=${period}`,
  );
  return response.data;
}

export interface WorkModePreferenceData {
  onSite: number;
  remote: number;
  hybrid: number;
  onSiteRate: number;
  remoteRate: number;
  hybridRate: number;
}

export async function fetchWorkModePreference(companyId: string, period: string): Promise<WorkModePreferenceData> {
  const response = await api.get<{ data: WorkModePreferenceData }>(
    `/companies/${companyId}/analytics/work-mode?period=${period}`,
  );
  return response.data;
}

export async function fetchPostingWorkMode(companyId: string, postingId: string, period: string): Promise<WorkModePreferenceData> {
  const response = await api.get<{ data: WorkModePreferenceData }>(
    `/companies/${companyId}/analytics/postings/${postingId}/work-mode?period=${period}`,
  );
  return response.data;
}

export interface SalaryBenchmarkData {
  hasBenchmark: boolean;
  yourSalary: number | null;
  marketMedian: number | null;
  sampleSize: number;
  label: 'below' | 'competitive' | 'above' | 'unknown';
  differencePercent: number | null;
  salaryPeriod: string | null;
  currency: string | null;
}

export interface PostingDrillDownData {
  funnel: CompanyFunnelData;
  saveTrend: TrendPoint[];
  applyTrend: TrendPoint[];
  workMode: WorkModePreferenceData;
  salaryBenchmark: SalaryBenchmarkData;
}

export async function fetchPostingDrillDown(companyId: string, postingId: string, period: string): Promise<PostingDrillDownData> {
  const response = await api.get<{ data: PostingDrillDownData }>(
    `/companies/${companyId}/analytics/postings/${postingId}/drill-down?period=${period}`,
  );
  return response.data;
}
