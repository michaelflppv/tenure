/**
 * @fileoverview Manages selected roles for the job comparison feature.
 *
 * This hook loads the saved comparison selection and provides actions
 * for removing or saving selected role ids.
 */

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchJobComparisonSelection,
  updateJobComparisonSelection,
  type JobComparisonSelection,
} from '@/api/jobComparison';
import { jobComparisonKeys } from '@/lib/queryKeys';
import { useAuth } from '@/hooks/useAuth';
import { ApiError } from '@/lib/apiClient';
import { useUpgradePromptStore } from '@/store/upgradePromptStore';

export function useComparisonSelection() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const openUpgradePrompt = useUpgradePromptStore(s => s.openUpgradePrompt);

  // Guests keep an in-session selection only; nothing is persisted server-side.
  const [guestSelectedRoleIds, setGuestSelectedRoleIds] = useState<string[]>([]);

  // Load the persisted comparison selection for the current applicant.
  const { data: comparisonSelection, isLoading: isComparisonLoading } = useQuery({
    queryKey: jobComparisonKeys.selection(),
    queryFn: fetchJobComparisonSelection,
    enabled: isAuthenticated,
  });

  const selectedRoleIds = isAuthenticated
    ? (comparisonSelection?.applicationIds ?? [])
    : guestSelectedRoleIds;

  // Persist selection changes and update the cached selection.
  const updateSelectionMutation = useMutation({
    mutationFn: updateJobComparisonSelection,

    // Optimistically update the selected role ids
    onMutate: async draftSelectedRoleIds => {
      await queryClient.cancelQueries({ queryKey: jobComparisonKeys.selection() });

      // Keep snapshot
      const previousSelection = queryClient.getQueryData<JobComparisonSelection>(
        jobComparisonKeys.selection(),
      );

      queryClient.setQueryData<JobComparisonSelection>(jobComparisonKeys.selection(), {
        applicationIds: draftSelectedRoleIds,
      });

      return { previousSelection };
    },

    // Request failed: restore the snapshot. A Free user who exceeded the
    // selection limit always sees the shared upgrade dialog, regardless of
    // prior dismissal.
    onError: (error, _selectedRoleIds, context) => {
      if (context?.previousSelection) {
        queryClient.setQueryData(jobComparisonKeys.selection(), context.previousSelection);
      }
      if (error instanceof ApiError && error.code === 'COMPARISON_LIMIT_REACHED') {
        openUpgradePrompt('comparisonLimit');
      }
    },

    // Request succeeded: Keep the cache aligned with the server response.
    onSuccess: selection => {
      queryClient.setQueryData(jobComparisonKeys.selection(), selection);
    },
  });

  // Remove one role id from the saved comparison selection.
  function removeSelectedRole(roleId: string) {
    const currentSelectedRoleIds = selectedRoleIds.filter(id => id !== roleId);
    if (isAuthenticated) updateSelectionMutation.mutate(currentSelectedRoleIds);
    else setGuestSelectedRoleIds(currentSelectedRoleIds);
  }

  // Save the full list of selected role ids.
  function saveSelectedRoles(draftSelectedRoleIds: string[]) {
    if (isAuthenticated) updateSelectionMutation.mutate(draftSelectedRoleIds);
    else setGuestSelectedRoleIds(draftSelectedRoleIds);
  }

  return {
    isComparisonLoading: isAuthenticated ? isComparisonLoading : false,
    selectedRoleIds,
    removeSelectedRole,
    saveSelectedRoles,
  };
}
