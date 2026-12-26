import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LocationAutocompleteInput } from '@/components/location/LocationAutocompleteInput';
import { formatLocation } from '@/utils/formatLocation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { updateCompanyProfile } from '../api/auth';
import { uploadFile } from '../api/upload';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { useImageFileSelection } from '@/hooks/useImageFileSelection';
import { ACCEPTED_TYPES } from '@/utils/validateImageFile';
import {
  FIELD_LABEL_CLS,
  GHOST_BTN_CLS,
  INPUT_CLS,
  PRIMARY_BTN_CLS,
} from '@/components/company/types';
import { Field, FieldError, FieldLabel } from './ui/field';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import type { CompanyProfile } from '../models/auth';

const schema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  industry: z.string().optional(),
  headquarterLocation: z.string().optional(),
  employeeRange: z.string().optional(),
  websiteURL: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface EditCompanyProfileModalProps {
  profile: CompanyProfile;
  onClose: () => void;
}

export default function EditCompanyProfileModal({
  profile,
  onClose,
}: EditCompanyProfileModalProps) {
  const queryClient = useQueryClient();
  const [isPending, setIsPending] = useState(false);
  const onInvalid = (error: { title: string; description: string }) =>
    toast.error(error.title, { description: error.description });
  const logo = useImageFileSelection({ onInvalid });
  const banner = useImageFileSelection({ onInvalid });

  // Show the freshly selected image if any, otherwise the persisted one.
  const logoPreview = logo.objectUrl ?? profile.logoURL ?? null;
  const bannerPreview = banner.objectUrl ?? profile.bannerImageURL ?? null;

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      companyName: profile.companyName,
      industry: profile.industry ?? '',
      headquarterLocation: profile.headquarterLocation ?? '',
      employeeRange: profile.employeeRange ?? '',
      websiteURL: profile.websiteURL ?? '',
      description: profile.description ?? '',
    },
  });

  const onSubmit = async (data: FormValues) => {
    setIsPending(true);
    try {
      const patch: Partial<CompanyProfile> = { ...data };
      if (logo.selectedFile) patch.logoURL = await uploadFile(logo.selectedFile);
      if (banner.selectedFile) patch.bannerImageURL = await uploadFile(banner.selectedFile);
      await updateCompanyProfile(patch);
      await queryClient.invalidateQueries({ queryKey: ['user'] });
      onClose();
    } catch {
      toast.error('Could not save changes', { description: 'Please try again.' });
    } finally {
      setIsPending(false);
    }
  };

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      {/* Modal panel — stop click propagation so clicking inside doesn't close */}
      <div
        className="bg-paper relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-lg"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="border-border flex items-center justify-between border-b px-6 py-4">
          <h2 className="font-display text-ink text-base font-semibold">Edit Company Profile</h2>
          <button
            onClick={onClose}
            className={cn(
              'font-display text-smoke hover:bg-sand hover:text-ink rounded-full px-2 py-1 text-xs transition-colors',
              FOCUS_RING_CLS,
            )}
            aria-label="Close"
          >
            [ ✕ ]
          </button>
        </div>

        {/* Scrollable body */}
        <form onSubmit={e => handleSubmit(onSubmit)(e)} className="flex flex-col overflow-y-auto">
          <div className="space-y-5 px-6 py-5">
            {/* Banner */}
            <div>
              <p className={cn(FIELD_LABEL_CLS, 'mb-1.5 block')}>Banner Image</p>
              <div
                className={cn(
                  'bg-sand relative h-28 w-full cursor-pointer overflow-hidden rounded-lg',
                  FOCUS_RING_CLS,
                )}
                onClick={() => document.getElementById('modal-banner-input')?.click()}
              >
                {bannerPreview && (
                  <img src={bannerPreview} alt="Banner" className="h-full w-full object-cover" />
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition-opacity hover:opacity-100">
                  <span className="font-display text-sm font-medium text-white">Change banner</span>
                </div>
              </div>
              <input
                id="modal-banner-input"
                type="file"
                accept={ACCEPTED_TYPES.join(',')}
                className="hidden"
                onChange={banner.selectFromInput}
              />
            </div>

            {/* Logo */}
            <div>
              <p className={cn(FIELD_LABEL_CLS, 'mb-1.5 block')}>Company Logo</p>
              <div
                className="relative w-fit cursor-pointer"
                onClick={() => document.getElementById('modal-logo-input')?.click()}
              >
                <Avatar className="border-border size-16 rounded-lg border-2 after:rounded-lg">
                  {logoPreview ? (
                    <AvatarImage src={logoPreview} alt="Logo" className="rounded-lg object-cover" />
                  ) : null}
                  <AvatarFallback className="font-display rounded-lg text-xl font-semibold">
                    {profile.companyName[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/25 opacity-0 transition-opacity hover:opacity-100">
                  <span className="font-display text-xs font-medium text-white">Change</span>
                </div>
              </div>
              <input
                id="modal-logo-input"
                type="file"
                accept={ACCEPTED_TYPES.join(',')}
                className="hidden"
                onChange={logo.selectFromInput}
              />
            </div>

            <Field data-invalid={!!errors.companyName}>
              <FieldLabel htmlFor="companyName" requiredMarking className={FIELD_LABEL_CLS}>
                Company Name
              </FieldLabel>
              <input
                {...register('companyName')}
                id="companyName"
                className={cn(INPUT_CLS, 'rounded-lg')}
              />
              <FieldError>{errors.companyName?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.industry}>
              <FieldLabel htmlFor="industry" className={FIELD_LABEL_CLS}>
                Industry
              </FieldLabel>
              <input
                {...register('industry')}
                id="industry"
                className={cn(INPUT_CLS, 'rounded-lg')}
              />
              <FieldError>{errors.industry?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.headquarterLocation}>
              <FieldLabel htmlFor="headquarterLocation" className={FIELD_LABEL_CLS}>
                Headquarters Location
              </FieldLabel>
              <Controller
                name="headquarterLocation"
                control={control}
                render={({ field }) => (
                  <LocationAutocompleteInput
                    id="headquarterLocation"
                    value={field.value ?? null}
                    onChange={loc => field.onChange(formatLocation(loc) ?? '')}
                    placeholder="e.g. Berlin, Germany"
                    inputClassName={cn(INPUT_CLS, 'rounded-lg')}
                  />
                )}
              />
              <FieldError>{errors.headquarterLocation?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.employeeRange}>
              <FieldLabel htmlFor="employeeRange" className={FIELD_LABEL_CLS}>
                Employee Range
              </FieldLabel>
              <input
                {...register('employeeRange')}
                id="employeeRange"
                placeholder="e.g. 1–10, 51–200, 1K–5K"
                className={cn(INPUT_CLS, 'rounded-lg')}
              />
              <FieldError>{errors.employeeRange?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.websiteURL}>
              <FieldLabel htmlFor="websiteURL" className={FIELD_LABEL_CLS}>
                Website URL
              </FieldLabel>
              <input
                {...register('websiteURL')}
                id="websiteURL"
                placeholder="https://example.com"
                className={cn(INPUT_CLS, 'rounded-lg')}
              />
              <FieldError>{errors.websiteURL?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.description}>
              <FieldLabel htmlFor="description" className={FIELD_LABEL_CLS}>
                Description
              </FieldLabel>
              <textarea
                {...register('description')}
                id="description"
                rows={3}
                className={cn(INPUT_CLS, 'rounded-lg')}
              />
              <FieldError>{errors.description?.message}</FieldError>
            </Field>
          </div>

          {/* Footer */}
          <div className="border-border flex justify-end gap-2 border-t px-6 py-4">
            <button type="button" className={cn(GHOST_BTN_CLS, 'rounded-full')} onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className={cn(PRIMARY_BTN_CLS, 'bg-charcoal hover:bg-charcoal/90 rounded-full')}
              disabled={isPending}
            >
              {isPending ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
