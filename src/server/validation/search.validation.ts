/**
 * @fileoverview Zod validation schemas for job search request bodies.
 */

import { z } from 'zod';

/**
 * Validates the request body for the natural-language job search
 * interpretation endpoint.
 *
 * The 500-character upper bound prevents excessively large inputs from
 * being forwarded to the Groq completion adapter.
 */
export const interpretQuerySchema = z.object({
  query: z.string().min(1).max(500),
});
