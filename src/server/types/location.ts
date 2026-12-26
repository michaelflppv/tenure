/**
 * @fileoverview Shared location value types.
 *
 * Locations may be stored as a plain string or a structured city/country
 * object depending on the source.
 */

/**
 * Structured location with optional city and country parts.
 */
export interface LocationObject {
  city?: string;
  country?: string;
}

/** A location as either a free-text string, a structured object, or null. */
export type LocationValue = string | LocationObject | null;
