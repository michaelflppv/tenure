/**
 * @fileoverview Zod validation schemas for the '/api/v1/job-comparison' endpoint group.
 */

import { z } from 'zod';

/** Schema for 'PUT /api/v1/job-comparison'. */
export const updateJobComparisonSelectionSchema = z.object({
  applicationIds: z.array(z.string().min(1, 'application id may not be empty')),
});

export type UpdateJobComparisonSelectionBody = z.infer<typeof updateJobComparisonSelectionSchema>;
