import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getCompanyJobPostings,
  updateJobPosting,
  getJobPostingById,
  createJobPosting,
  deleteJobPosting,
  parseJobPostingFromPdf,
} from '@/api/jobPosting';
import type { JobPosting, JobPostingStatus } from '@/models/jobPosting';

export const useCompanyJobPostings = (companyId: string) => {
  return useQuery({
    queryKey: ['jobPostings', companyId],
    queryFn: () => getCompanyJobPostings(companyId),
    enabled: !!companyId,
  });
};

export const useUpdateJobPostingStatus = (companyId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: JobPostingStatus }) =>
      updateJobPosting(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobPostings', companyId] });
      toast.success('Posting updated.');
    },
    onError: () => toast.error('Could not update posting.'),
  });
};

export const useJobPostingDetail = (id: string) => {
  return useQuery({
    queryKey: ['jobPosting', id],
    queryFn: () => getJobPostingById(id),
    enabled: !!id,
    refetchOnWindowFocus: false,
  });
};

export const useUpdateJobPosting = (companyId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<JobPosting> }) =>
      updateJobPosting(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['jobPostings', companyId] });
      queryClient.invalidateQueries({ queryKey: ['jobPosting', id] });
    },
  });
};

export const useCreateJobPosting = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof createJobPosting>[0]) => createJobPosting(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobPostings'] });
    },
  });
};

/** Deletes a job posting (soft-delete on the backend) and refreshes the company list. */
export const useDeleteJobPosting = (companyId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteJobPosting(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobPostings', companyId] });
      toast.success('Posting deleted.');
    },
    onError: () => toast.error('Could not delete posting.'),
  });
};

export const useParseJobPosting = () => {
  return useMutation({
    mutationFn: (file: File) => parseJobPostingFromPdf(file),
  });
};
