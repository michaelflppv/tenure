/**
 * @fileoverview Zod validation schemas for the digest-settings endpoint group.
 */

import { z } from 'zod';

/**
 * Schema for `PATCH /api/v1/applicants/me/digest-settings`.
 * At least one field must be provided.
 */
export const updateDigestSettingsSchema = z
  .object({
    enabled: z.boolean().optional(),
    frequency: z.enum(['daily', 'weekly']).optional(),
  })
  .refine((data) => data.enabled !== undefined || data.frequency !== undefined, {
    message: 'At least one of enabled or frequency must be provided',
  });

export type UpdateDigestSettingsBody = z.infer<typeof updateDigestSettingsSchema>;
