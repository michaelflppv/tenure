/**
 * @fileoverview UI constants for the company-applications feature domain.
 */

import { CompanyStage } from '@/models/companyApplications';

/** Ordered active company pipeline stages shown in the applicant review tracker. */
export const COMPANY_STAGES = [
  CompanyStage.New,
  CompanyStage.Reviewing,
  CompanyStage.Interview,
  CompanyStage.Offer,
] as const;

/**
 * Maps each advanceable stage to its button label and target stage.
 * Stages absent from this map (Offer, Rejected, Withdrawn) show no advance button.
 */
export const ADVANCE_ACTION: Partial<Record<CompanyStage, { label: string; to: CompanyStage }>> = {
  [CompanyStage.New]: { label: 'Mark as Reviewing', to: CompanyStage.Reviewing },
  [CompanyStage.Reviewing]: { label: 'Advance to Interview', to: CompanyStage.Interview },
  [CompanyStage.Interview]: { label: 'Make Offer', to: CompanyStage.Offer },
};
