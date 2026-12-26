/** @fileoverview Hook wrapping the company-side application actions
 * (advance, reject, document download) with their pending state,
 * list invalidation, and toasts.
 * */

import { useState } from 'react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import {
  downloadApplicantDocument,
  advanceCompanyStage,
  rejectApplication,
} from '@/api/companyApplications.ts';
import { companyApplicationKeys } from '@/lib/queryKeys.ts';
import type { CompanyStage } from '@/models/companyApplications';

/**
 * Provides the imperative actions a recruiter performs on an incoming application.
 * Each action invalidates the posting's application list and surfaces a toast.
 *
 * @param postingId - JobPosting ID used for list invalidation and document downloads.
 */
export function useApplicationActions(postingId: string) {
  const queryClient = useQueryClient();
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  /** Advances an application to the given stage. */
  async function advanceStage(applicationId: string, toStage: CompanyStage) {
    setIsAdvancing(true);
    try {
      await advanceCompanyStage(applicationId, toStage);
      await queryClient.invalidateQueries({ queryKey: companyApplicationKeys.list(postingId) });
      toast.success(`Advanced to ${toStage}`);
    } catch {
      toast.error('Failed to advance stage');
    } finally {
      setIsAdvancing(false);
    }
  }

  /**
   * Rejects an application.
   *
   * @returns True when the rejection succeeded, false otherwise.
   */
  async function reject(applicationId: string): Promise<boolean> {
    setIsRejecting(true);
    try {
      await rejectApplication(applicationId);
      await queryClient.invalidateQueries({ queryKey: companyApplicationKeys.list(postingId) });
      toast.success('Application rejected');
      return true;
    } catch {
      toast.error('Failed to reject application');
      return false;
    } finally {
      setIsRejecting(false);
    }
  }

  /** Downloads a single applicant document, toasting on failure. */
  async function downloadDocument(applicationId: string, documentId: string, fileName: string) {
    try {
      await downloadApplicantDocument(postingId, applicationId, documentId, fileName);
    } catch {
      toast.error('Download failed. Please try again.');
    }
  }

  return { isAdvancing, advanceStage, isRejecting, reject, downloadDocument };
}
