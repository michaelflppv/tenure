/**
 * @fileoverview TanStack Query hook covering all company-side appointment operations
 * for a single application: fetching the current draft, upserting on auto-save, and
 * dispatching the finalized appointment to the applicant.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  fetchCompanyAppointment,
  upsertCompanyAppointment,
  sendCompanyAppointment,
  type UpsertAppointmentBody,
} from '@/api/companyApplications.ts';
import { companyApplicationKeys } from '@/lib/queryKeys.ts';

/**
 * Provides server state for the company appointment form.
 *
 * @param applicationId - Application ID whose appointment is being managed.
 * @param postingId     - JobPosting ID used to invalidate the applications list on send.
 */
export function useCompanyAppointment(applicationId: string, postingId: string) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: companyApplicationKeys.appointment(applicationId),
    queryFn: () => fetchCompanyAppointment(applicationId),
    enabled: !!applicationId,
    staleTime: 30_000,
  });

  const upsertMutation = useMutation({
    mutationFn: (body: UpsertAppointmentBody) => upsertCompanyAppointment(applicationId, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: companyApplicationKeys.appointment(applicationId),
      });
    },
  });

  const sendMutation = useMutation({
    mutationFn: () => sendCompanyAppointment(applicationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: companyApplicationKeys.appointment(applicationId),
      });
      void queryClient.invalidateQueries({
        queryKey: companyApplicationKeys.list(postingId),
      });
      toast.success('Appointment sent to applicant');
    },
    onError: () => toast.error('Failed to send appointment'),
  });

  return { query, upsertMutation, sendMutation };
}
