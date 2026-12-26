/**
 * @fileoverview Date parsing utilities for provider-boundary normalization.
 */

/**
 * Converts a provider-supplied date string into a valid Date for persistence.
 *
 * Any value that cannot be parsed into a finite timestamp is replaced with the
 * Unix epoch, preserving the parent document while signaling unknown provenance.
 *
 * @param value - Raw date string from an external provider, which may be null
 *   or undefined when the field is optional in the provider's schema.
 * @returns Valid Date object safe for Mongoose date validation.
 */
export function parseDateSafe(value: string | null | undefined): Date {
  const parsed = new Date(value ?? 0);
  return Number.isNaN(parsed.getTime()) ? new Date(0) : parsed;
}

/**
 * Returns the UTC calendar day (`YYYY-MM-DD`) a timestamp falls in.
 *
 * @param date - Timestamp to bucket.
 */
export function utcDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}
