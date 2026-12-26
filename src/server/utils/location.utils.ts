/**
 * @fileoverview Display helpers for {@link LocationValue}.
 */

import type { LocationValue } from '../types/location.js';

/**
 * Formats a {@link LocationValue} into a single display string.
 *
 * @param location - Raw location value from the data source.
 * @returns A "City, Country" style string, or undefined if no parts are set.
 */
export function formatLocation(location?: LocationValue): string | undefined {
  if (!location) return undefined;
  if (typeof location === 'string') return location;

  return (
    [location.city, location.country].filter(Boolean).join(', ') || undefined
  );
}
