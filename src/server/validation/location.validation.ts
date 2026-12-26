/**
 * @fileoverview Zod validation schemas for location endpoints.
 */

import { z } from 'zod';

/** Schema for normalized location objects selected from autocomplete. */
export const locationObjectSchema = z
  .object({
    city: z.string().min(1).optional(),
    country: z.string().min(1).optional(),
  })
  .refine((value) => Boolean(value.city || value.country), {
    message: 'Location must include a city or country',
  });

/** Schema for an optional location field. */
export const locationValueSchema = z.union([z.string(), locationObjectSchema, z.null()]);

/** Schema for a mandatory location field. */
export const requiredLocationValueSchema = z.union([z.string().trim().min(1), locationObjectSchema]);

/** Query schema for `GET /api/v1/locations/autocomplete`. */
export const locationAutocompleteQuerySchema = z.object({
  query: z.string().trim().min(2).max(120),
  limit: z.coerce.number().int().min(1).max(10).optional(),
});

export type LocationAutocompleteQuery = z.infer<typeof locationAutocompleteQuerySchema>;
