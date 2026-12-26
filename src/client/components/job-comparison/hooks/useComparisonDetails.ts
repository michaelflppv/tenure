/**
 * @fileoverview Loads benefits for the selected roles and merges them into
 * full comparison rows.
 *
 * This hook takes the available roles + selected role ids, then fetches
 * application details to add benefits for each selected role.
 */

import { useQueries } from '@tanstack/react-query';
import { useMemo } from 'react';

import { fetchApplicationDetail } from '@/api/application';
import { applicationKeys } from '@/lib/queryKeys';
import type { ComparisonRole } from '@/models/comparisonRole';
import { useAuth } from '@/hooks/useAuth';

/** Returns the selected roles with their benefits. */
export function useComparisonDetails(roles: ComparisonRole[], selectedRoleIds: string[]) {
  const { isAuthenticated } = useAuth();

  // Fetch details for every selected application. Guests compare demo board cards
  // that do not exist server-side, so detail fetches are skipped (benefits empty).
  const detailsQueries = useQueries({
    queries: selectedRoleIds.map(roleId => ({
      queryKey: applicationKeys.detail(roleId),
      queryFn: () => fetchApplicationDetail(roleId),
      staleTime: 1000 * 60,
      enabled: isAuthenticated,
    })),
  });

  // Build the selected roles enriched with benefits
  const comparisonRoles = useMemo(() => {
    const rolesList: ComparisonRole[] = [];

    selectedRoleIds.forEach((roleId, index) => {
      const role = roles.find(r => r.id === roleId);
      if (role) {
        const benefits = detailsQueries[index]?.data?.benefits ?? [];
        rolesList.push({ ...role, benefits });
      }
    });

    return rolesList;
  }, [roles, selectedRoleIds, detailsQueries]);

  return comparisonRoles;
}
