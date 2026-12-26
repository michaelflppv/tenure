import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateApplicationNotes } from '@/api/application.ts';
import { applicationKeys } from '@/lib/queryKeys.ts';

/** Mutation for persisting notes to the server (used by the 1 s debounce autosave). */
export function useUpdateNotesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, userNotes }: { id: string; userNotes: string }) =>
      updateApplicationNotes(id, userNotes),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.detail(id) });
    },
  });
}
