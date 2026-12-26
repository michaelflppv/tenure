/**
 * @fileoverview React Query mutation hooks for company profile updates,
 * including inline logo and banner image changes.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateCompanyProfile } from '../api/auth';
import { uploadFile } from '../api/upload';
import type { CompanyProfile } from '../models/auth';

/** The company-profile image fields editable inline from the company header. */
type CompanyImageField = 'logoURL' | 'bannerImageURL';

/** Patches company profile fields and refreshes the cached user data. */
export const useUpdateCompanyProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (patch: Partial<CompanyProfile>) => updateCompanyProfile(patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};

/**
 * Uploads a new company logo or banner (via the generic file uploader),
 * persists the resulting URL on the company profile, and refreshes the cached
 * user data.
 */
export const useUpdateCompanyImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ file, field }: { file: File; field: CompanyImageField }) => {
      const url = await uploadFile(file);
      return updateCompanyProfile({ [field]: url });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};
