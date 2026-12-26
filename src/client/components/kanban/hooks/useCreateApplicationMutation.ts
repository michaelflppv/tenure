import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { createApplication } from '@/api/application.ts';
import { applicationKeys } from '@/lib/queryKeys.ts';
import { useBoardStore } from '@/store/boardStore.ts';
import type { ApplicationStage } from '@/models/application';
import type { PublicJobPosting as JobPosting } from '@/models/jobPosting';

interface CreateApplicationVariables {
  postingId: string;
  applicantStage: ApplicationStage;
  posting: JobPosting;
}

/** Mutation that creates an Application from a JobPosting dragged onto the board. */
export function useCreateApplicationMutation() {
  const queryClient = useQueryClient();
  const { optimisticCreateFromPosting, replaceOptimisticCreate, rollbackOptimisticCreate } =
    useBoardStore();

  return useMutation({
    mutationFn: ({ postingId, applicantStage }: CreateApplicationVariables) =>
      createApplication(postingId, applicantStage),

    onMutate: ({ posting, applicantStage }: CreateApplicationVariables) => {
      const tempId = `optimistic-${posting.id}-${Date.now()}`;
      optimisticCreateFromPosting(tempId, posting, applicantStage);
      return { tempId, applicantStage };
    },

    onSuccess: (application, _vars, context) => {
      if (context) {
        replaceOptimisticCreate(context.tempId, application);
      }
      return queryClient.invalidateQueries({ queryKey: applicationKeys.all });
    },

    onError: (_error, _vars, context) => {
      if (context) {
        rollbackOptimisticCreate(context.tempId, context.applicantStage);
      }
      toast.error('Failed to add job', {
        description: 'The card has been removed from the board. Please try again.',
      });
    },
  });
}
