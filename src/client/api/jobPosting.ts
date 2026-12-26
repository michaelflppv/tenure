import { api } from '../lib/apiClient';
import type {
  Currency,
  JobPosting,
  JobPostingDetail,
  PostingFilters,
  PublicJobPosting,
} from '../models/jobPosting';
import type { LocationValue } from '@/models/location';

interface CreateJobPostingPayload {
  title: string;
  description: string;
  location: LocationValue;
  salaryMin?: number;
  salaryMax?: number;
  currency?: Currency;
  contractType: string;
  workArrangement: string;
  benefits?: string[];
  startDate?: string;
}

export const createJobPosting = async (payload: CreateJobPostingPayload) => {
  const { data } = await api.post<{ data: JobPosting }>('/job-posting', payload);
  return data;
};

export const getJobPostingById = async (id: string) => {
  const { data } = await api.get<{ data: JobPosting }>(`/job-posting/${id}`);
  return data;
};

export const getCompanyJobPostings = async (companyId: string) => {
  const { data } = await api.get<{ data: JobPosting[] }>(`/companies/${companyId}/job-postings`);
  return data;
};

export const updateJobPosting = async (id: string, payload: Partial<JobPosting>) => {
  const { data } = await api.put<{ data: JobPosting }>(`/job-posting/${id}`, payload);
  return data;
};

export const deleteJobPosting = async (id: string) => {
  await api.delete(`/job-posting/${id}`);
};

export const parseJobPostingFromPdf = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const { data } = await api.postForm<{ data: Partial<JobPosting> }>('/job-posting/parse', formData);
  return data;
};

/** Fetch public job postings  filtered by the Kanban search panel criteria. */
export async function fetchPostings(filters?: PostingFilters): Promise<PublicJobPosting[]> {
  const params = new URLSearchParams();
  if (filters?.query) params.set('query', filters.query);
  if (filters?.location) params.set('location', filters.location);
  if (filters?.contractType) params.set('contractType', filters.contractType);
  if (filters?.workArrangement) params.set('workArrangement', filters.workArrangement);
  if (filters?.salaryMin != null) params.set('salaryMin', String(filters.salaryMin));
  if (filters?.salaryMax != null) params.set('salaryMax', String(filters.salaryMax));

  const query = params.toString() ? `?${params.toString()}` : '';
  const response = await api.get<{ data: PublicJobPosting[] }>(`/postings${query}`);
  return response.data;
}

/** Fetch a single public posting detail for the applicant Kanban preview panel. */
export async function fetchPostingDetail(id: string): Promise<JobPostingDetail> {
  const response = await api.get<{ data: JobPostingDetail }>(`/job-posting/${id}`);
  return response.data;
}
