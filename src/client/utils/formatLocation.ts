/**
 * @fileoverview Formats a location value into a human-readable display string.
 */

import type { LocationValue } from '@/models/location';

/** Renders a location as a display string from city/country. */
export function formatLocation(location?: LocationValue): string | undefined {
  if (!location) return undefined;
  if (typeof location === 'string') return location;

  return [location.city, location.country].filter(Boolean).join(', ') || undefined;
}
