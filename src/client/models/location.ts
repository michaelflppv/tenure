/**
 * @fileoverview Shared TypeScript models for location values.
 */

export interface LocationObject {
  city?: string;
  country?: string;
}

export type LocationValue = string | LocationObject | null;
