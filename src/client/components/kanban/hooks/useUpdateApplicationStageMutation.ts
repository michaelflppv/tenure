import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { updateApplicationStage } from '@/api/application.ts';
import { applicationKeys } from '@/lib/queryKeys.ts';
import { useBoardStore } from '@/store/boardStore.ts';
import type { ApplicationStage } from '@/models/application';

/** Mutation that moves an application card to a new stage with optimistic update and rollback. */
export function useUpdateApplicationStageMutation() {
  const queryClient = useQueryClient();
  const { optimisticMove, rollback } = useBoardStore();

  return useMutation({
    mutationFn: ({
      id,
      toStage,
    }: {
      id: string;
      toStage: ApplicationStage;
      fromStage: ApplicationStage;
    }) => updateApplicationStage(id, toStage),

    onMutate: ({
      id,
      toStage,
      fromStage,
    }: {
      id: string;
      toStage: ApplicationStage;
      fromStage: ApplicationStage;
    }) => {
      optimisticMove(id, fromStage, toStage);
      return { id, fromStage, toStage };
    },

    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: applicationKeys.all });
    },

    onError: (_error, _vars, context) => {
      if (context) {
        rollback(context.id, context.fromStage, context.toStage);
        toast.error('Failed to update stage', {
          description: 'The card has been moved back. Please try again.',
        });
      }
    },
  });
}
