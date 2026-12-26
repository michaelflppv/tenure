/**
 * @fileoverview TanStack Query mutation hook for hard-deleting an application.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { deleteApplication } from '@/api/application.ts';
import { applicationKeys } from '@/lib/queryKeys.ts';
import { useBoardStore } from '@/store/boardStore.ts';
import type { Application, ApplicationStage } from '@/models/application';
import { findApplicationInCards } from '@/components/kanban/types';

/** Context snapshot captured in onMutate so onError can restore the card. */
interface DeleteMutationContext {
  id: string;
  stage: ApplicationStage | undefined;
  card: Application | undefined;
}

/**
 * Mutation hook for hard-deleting an application with optimistic removal.
 * On mutate: removes the card from the board store immediately.
 * On success: closes the application detail panel, invalidates the board cache,
 *   and shows a success toast.
 * On error: restores the card to its original stage and shows an error toast.
 */
export function useDeleteApplicationMutation() {
  const queryClient = useQueryClient();
  const { optimisticRemove, optimisticRestore, selectApplication } = useBoardStore();

  return useMutation<void, Error, string, DeleteMutationContext>({
    mutationFn: (id: string) => deleteApplication(id),

    onMutate: (id: string): DeleteMutationContext => {
      // Snapshot the card before removing it so onError can restore it.
      const allCards = useBoardStore.getState().cards;
      const found = findApplicationInCards(allCards, id);

      optimisticRemove(id);
      return { id, stage: found?.stage, card: found?.card };
    },

    onSuccess: () => {
      selectApplication(null);
      toast.success('Application removed', {
        description: 'The application and its documents have been deleted.',
      });
      return queryClient.invalidateQueries({ queryKey: applicationKeys.all });
    },

    onError: (_error, _id, context) => {
      if (context?.stage && context.card) {
        optimisticRestore(context.id, context.stage, context.card);
      }
      toast.error('Failed to remove application', {
        description: 'The application has been restored. Please try again.',
      });
    },
  });
}
