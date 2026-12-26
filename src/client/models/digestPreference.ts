/**
 * @fileoverview TypeScript types for the applicant digest-settings resource.
 */

/** Digest email frequency matching the Backend DigestInterval enum values. */
export type DigestFrequency = 'daily' | 'weekly';

/** Platform-level applicant opt-in preference for company news digest emails. */
export interface DigestSettings {
  enabled: boolean;
  frequency: DigestFrequency;
}

/** Partial update shape accepted by the PATCH endpoint. */
export type DigestSettingsPatch = Partial<DigestSettings>;
