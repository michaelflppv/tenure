/**
 * @fileoverview Error message extraction utilities for adapter catch blocks.
 */

/**
 * Extracts a human-readable message string from an unknown caught value.
 *
 * Handles the two common cases: an `Error` instance (returns `.message`) and
 * any other thrown value (coerces with `String()`).
 *
 * @param err - Unknown value received in a catch clause.
 * @returns String message suitable for inclusion in an AppError description.
 */
export function extractErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}
