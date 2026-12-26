/**
 * @fileoverview TanStack Query hooks for the applicant digest-settings resource.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { digestSettingsKeys } from '@/lib/queryKeys';
import { fetchDigestSettings, updateDigestSettings } from '@/api/digestPreference';
import type { DigestSettings, DigestSettingsPatch } from '@/models/digestPreference';

/**
 * Fetches the applicant's platform-level digest settings.
 */
export function useDigestSettings() {
  return useQuery({
    queryKey: digestSettingsKeys.settings(),
    queryFn: fetchDigestSettings,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Mutation for updating the applicant's platform-level digest settings.
 * Applies an optimistic cache update so the toggle and frequency control respond
 * instantly, rolling back and surfacing a toast if the request fails.
 */
export function useUpdateDigestSettingsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (patch: DigestSettingsPatch) => updateDigestSettings(patch),

    onMutate: async (patch: DigestSettingsPatch) => {
      await queryClient.cancelQueries({ queryKey: digestSettingsKeys.settings() });
      const previous = queryClient.getQueryData<DigestSettings>(digestSettingsKeys.settings());
      if (previous) {
        queryClient.setQueryData<DigestSettings>(digestSettingsKeys.settings(), {
          ...previous,
          ...patch,
        });
      }
      return { previous };
    },

    onError: (_error, _patch, context) => {
      if (context?.previous) {
        queryClient.setQueryData(digestSettingsKeys.settings(), context.previous);
      }
      toast.error('Failed to update digest settings', { description: 'Please try again.' });
    },

    onSettled: () => queryClient.invalidateQueries({ queryKey: digestSettingsKeys.settings() }),
  });
}
