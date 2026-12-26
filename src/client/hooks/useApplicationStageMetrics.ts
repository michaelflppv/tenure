/**
 * @fileoverview React Query hook for applicant application stage metrics.
 *
 * This file derives the Applicant Profile workspace counters from the same
 * application data used by the Kanban board, including terminal stages.
 */

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchUserApplications } from '@/api/application';
import { applicationKeys } from '@/lib/queryKeys';
import { ApplicationStage, APPLICATION_STAGES } from '@/models/application';
import { useAuth } from './useAuth';

export interface ApplicationStageMetric {
  stage: ApplicationStage;
  count: number;
}

/** Loads and counts the current applicant's applications by Kanban stage. */
export function useApplicationStageMetrics() {
  const { isAuthenticated } = useAuth();

  const query = useQuery({
    queryKey: applicationKeys.list(),
    queryFn: fetchUserApplications,
    staleTime: 1000 * 30,
    enabled: isAuthenticated,
  });

  const metrics = useMemo<ApplicationStageMetric[]>(() => {
    // Pre-seed every stage at 0.
    const counts = new Map<ApplicationStage, number>(APPLICATION_STAGES.map(stage => [stage, 0]));

    for (const application of query.data ?? []) {
      counts.set(application.applicantStage, counts.get(application.applicantStage)! + 1);
    }

    return APPLICATION_STAGES.map(stage => ({
      stage,
      count: counts.get(stage) ?? 0,
    }));
  }, [query.data]);

  // Check whether the user has at least one application in any stage.
  const hasAnyCount = metrics.some(metric => metric.count > 0)

  return {
    metrics,
    hasAnyCount,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
