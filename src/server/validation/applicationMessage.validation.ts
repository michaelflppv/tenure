/**
 * @fileoverview Zod validation schemas for the application message endpoint.
 */

import { z } from 'zod';

/**
 * Schema for the body of a send-message request.
 */
export const sendApplicationMessageSchema = z.object({
  subject: z
    .string()
    .min(1, 'subject must not be empty')
    .max(200, 'subject must not exceed 200 characters'),
  messageBody: z
    .string()
    .min(1, 'messageBody must not be empty')
    .max(8000, 'messageBody must not exceed 8000 characters'),
});

/** Inferred TypeScript type for a validated send-message request body. */
export type SendApplicationMessageBody = z.infer<typeof sendApplicationMessageSchema>;
