import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { applicationKeys } from '@/lib/queryKeys.ts';
import { submitApplication } from '@/api/application.ts';

/**
 * Returns a mutation that formally submits an application to the company.
 *
 * @param applicationId - The application to submit. Used to scope cache invalidation.
 */
export function useSubmitApplicationMutation(applicationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => submitApplication(applicationId),
    onSuccess: () => {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: applicationKeys.list() }),
        queryClient.invalidateQueries({ queryKey: applicationKeys.detail(applicationId) }),
      ]);
      toast.success('Application submitted', {
        description: 'The company can now review your profile and documents.',
      });
    },
    onError: (err: Error) => {
      const isAlreadySubmitted = err.message?.includes('400');
      toast.error(isAlreadySubmitted ? 'Already submitted' : 'Submission failed', {
        description: isAlreadySubmitted
          ? 'This application has already been submitted.'
          : 'Please try again.',
      });
    },
  });
}
