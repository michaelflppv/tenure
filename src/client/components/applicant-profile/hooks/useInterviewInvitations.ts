/**
 * Loads the authenticated applicant's company-sent interview invitations for the
 * profile page. Owns the TanStack Query interaction for the InterviewInvitations
 * feature boundary and is consumed by InterviewInvitationsCard; query keys are
 * sourced from the shared registry in `@/lib/queryKeys`.
 */

import { useQuery } from '@tanstack/react-query';
import { fetchInterviewInvitations } from '@/api/application';
import { applicationKeys } from '@/lib/queryKeys';
import { useAuth } from '@/hooks/useAuth';

/** Fetches company-sent interview invitations for the current applicant. */
export function useInterviewInvitations() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: applicationKeys.interviewInvitations(),
    queryFn: fetchInterviewInvitations,
    enabled: isAuthenticated,
    staleTime: 1000 * 60,
  });
}
