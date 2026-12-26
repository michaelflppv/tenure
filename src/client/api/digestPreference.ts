/**
 * @fileoverview API client functions for the applicant digest-settings resource.
 */

import { api } from '@/lib/apiClient';
import type { DigestSettings, DigestSettingsPatch } from '@/models/digestPreference';

/** Fetch the authenticated applicant's platform-level digest settings. */
export async function fetchDigestSettings(): Promise<DigestSettings> {
  const response = await api.get<{ data: DigestSettings }>('/applicants/me/digest-settings');
  return response.data;
}

/** Update the authenticated applicant's platform-level digest settings. */
export async function updateDigestSettings(patch: DigestSettingsPatch): Promise<DigestSettings> {
  const response = await api.patch<{ data: DigestSettings }>(
    '/applicants/me/digest-settings',
    patch,
  );
  return response.data;
}
