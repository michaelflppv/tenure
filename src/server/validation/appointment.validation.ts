/**
 * @fileoverview Zod validation schemas for the appointment endpoints on
 * '/api/v1/applications/:id/appointment'.
 */

import { z } from 'zod';

/** Schema for 'PUT /api/v1/applications/:id/appointment'. */
export const upsertAppointmentSchema = z.object({
  title: z.string().min(1, 'title is required'),
  startDateTime: z.iso.datetime({ error: 'startDateTime must be a valid ISO 8601 datetime' }),
  endDateTime: z.iso
    .datetime({ error: 'endDateTime must be a valid ISO 8601 datetime' })
    .optional(),
  callLink: z.union([z.url({ error: 'callLink must be a valid URL' }), z.literal('')]).optional(),
  location: z.string().optional(),
});

export type UpsertAppointmentBody = z.infer<typeof upsertAppointmentSchema>;
