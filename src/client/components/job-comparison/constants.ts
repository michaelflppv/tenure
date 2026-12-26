/**
 * @fileoverview Shared constants for the job-comparison feature.
 */
import { ApplicationStage } from '@/models/application';

/** Midday-flat pill badge styles for each application stage. Blue reads as positive/data. */
export const STAGE_BADGE_CLASS: Record<ApplicationStage, string> = {
  [ApplicationStage.Saved]: 'rounded-full bg-sand text-[#121212]',
  [ApplicationStage.Applied]: 'rounded-full border border-border bg-[#ffffff] text-[#121212]',
  [ApplicationStage.Interview]: 'rounded-full bg-sand text-[#121212]',
  [ApplicationStage.Offer]: 'rounded-full bg-[#3B71CA]/10 text-[#3B71CA]',
  [ApplicationStage.Rejected]: 'rounded-full bg-sand text-[#616161]',
  [ApplicationStage.Accepted]: 'rounded-full bg-[#3B71CA] text-white',
};
