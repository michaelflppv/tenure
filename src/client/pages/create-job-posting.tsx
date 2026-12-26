import { useNavigate, useParams } from 'react-router';
import { useForm, useWatch, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  FIELD_LABEL_CLS,
  INPUT_CLS,
  PRIMARY_BTN_CLS,
  GHOST_BTN_CLS,
  CONTENT_CARD_CLS,
} from '@/components/company/types';
import { ConfirmDiscardDialog } from '@/components/ConfirmDiscardDialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { JobPostingPreview } from '@/components/jobPostingPreview.tsx';
import DatePicker from '@/components/ui/date-picker';
import { ContractWorkArrangementRow } from '@/components/company/job-posting-form/ContractWorkArrangementRow';
import { JobFieldSeniorityRow } from '@/components/company/job-posting-form/JobFieldSeniorityRow';
import { SalaryRangeRow } from '@/components/company/job-posting-form/SalaryRangeRow';
import { CurrencyPeriodRow } from '@/components/company/job-posting-form/CurrencyPeriodRow';
import { JobPostingImport } from '@/components/company/job-posting-form/JobPostingImport';
import { JobPostingParseReview } from '@/components/company/job-posting-form/JobPostingParseReview';
import { ImportStatusPill } from '@/components/company/job-posting-form/ImportStatusPill';
import {
  CreateJobPostingSchema,
  ContractType,
  WorkArrangement,
  Currency,
  ImportSource,
} from '@/models/jobPosting';
import { useAuth } from '@/hooks/useAuth';
import {
  useCreateJobPosting,
  useUpdateJobPosting,
  useJobPostingDetail,
} from '@/hooks/useJobPosting';
import { TitleLocationRow } from '@/components/company/job-posting-form/TitleLocationRow';
import { formatDateInputValue } from '@/utils/formatDate';

export default function CreateJobPostingComponent() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  const { user } = useAuth();
  const companyId = user?.userId ?? '';

  const create = useCreateJobPosting();
  const update = useUpdateJobPosting(companyId);
  const { data: existingPosting, isLoading: postingLoading } = useJobPostingDetail(id ?? '');
  const [discardOpen, setDiscardOpen] = useState(false);
  const [importMode, setImportMode] = useState(false);
  const [importMetadata, setImportMetadata] = useState<Record<string, 'parsed' | 'missing'> | null>(null);
  const [parsedDataForReview, setParsedDataForReview] = useState<any>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    getValues,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(CreateJobPostingSchema),
    defaultValues: {
      currency: Currency.EUR,
      contractType: ContractType.FullTime,
      workArrangement: WorkArrangement.OnSite,
    },
  });

  useEffect(() => {
    if (!existingPosting) return;
    reset({
      title: existingPosting.title,
      description: existingPosting.description,
      location: existingPosting.location ?? undefined,
      contractType: existingPosting.contractType,
      workArrangement: existingPosting.workArrangement,
      jobField: existingPosting.jobField,
      seniorityLevel: existingPosting.seniorityLevel,
      currency: existingPosting.currency,
      salaryPeriod: existingPosting.salaryPeriod,
      startDate: formatDateInputValue(existingPosting.startDate),
      salaryMin: existingPosting.salaryMin,
      salaryMax: existingPosting.salaryMax,
      benefits: existingPosting.benefits?.join(', ') ?? '',
    });
  }, [existingPosting, reset]);

  const salaryMin = useWatch({ control, name: 'salaryMin' });
  const salaryMax = useWatch({ control, name: 'salaryMax' });
  const isSalaryProvided = Number(salaryMin) > 0 || Number(salaryMax) > 0;

  const preview = useWatch({ control }) as Partial<z.infer<typeof CreateJobPostingSchema>>;

  const isPending = isEditMode ? update.isPending : create.isPending;

  function handleCancel() {
    if (!isDirty) {
      navigate('/company/postings');
      return;
    }
    if (localStorage.getItem('tenure:confirm-discard-posting') === 'true') {
      navigate('/company/postings');
      return;
    }
    setDiscardOpen(true);
  }

  const onSubmit = (data: z.infer<typeof CreateJobPostingSchema>) => {
    const payload = {
      ...data,
      location: data.location as any,
      salaryMin: data.salaryMin && data.salaryMin > 0 ? data.salaryMin : undefined,
      salaryMax: data.salaryMax && data.salaryMax > 0 ? data.salaryMax : undefined,
      benefits: data.benefits ? data.benefits.split(',').map(b => b.trim()) : [],
      startDate: formatDateInputValue(data.startDate),
      ...(importMetadata ? { importSource: ImportSource.PDF } : {}),
    };
    if (isEditMode) {
      update.mutate(
        { id: id!, payload },
        {
          onSuccess: () => navigate('/company/postings'),
          onError: () => toast.error('Could not save changes.'),
        },
      );
    } else {
      create.mutate(payload, {
        onSuccess: () => navigate('/company/postings'),
        onError: () => toast.error('Could not create posting.'),
      });
    }
  };

  if (isEditMode && postingLoading) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <div className={CONTENT_CARD_CLS}>
          <p className="text-smoke text-sm">Loading posting…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl lg:grid lg:grid-cols-2 lg:gap-8">
      <div className={CONTENT_CARD_CLS}>
        <div className="flex justify-between items-center mb-6">
          <h1 className="font-display text-ink text-lg font-semibold">
            {isEditMode ? 'Edit Job Posting' : importMode ? 'Upload, parse, then publish' : 'Create Job Posting'}
          </h1>
          {!isEditMode && (
            <button 
              type="button"
              onClick={() => {
                if (!importMode && isDirty) {
                  if (window.confirm('Switching to import mode will clear your current form data. Continue?')) {
                    reset();
                    setImportMode(true);
                  }
                } else {
                  setImportMode(!importMode);
                }
              }}
              className={PRIMARY_BTN_CLS}
            >
              {importMode ? 'Switch to Manual' : 'Switch to Import'}
            </button>
          )}
        </div>

        {importMode && !parsedDataForReview ? (
          <JobPostingImport 
            onParsed={(data) => {
              const sanitizedData: Record<string, any> = {};
              Object.keys(data).forEach((key) => {
                const val = data[key];
                sanitizedData[key] = val === '' || val === null ? undefined : val;
              });

              const newMetadata: Record<string, 'parsed' | 'missing'> = {};
              const fields = ['title', 'description', 'location', 'contractType', 'workArrangement', 'jobField', 'seniorityLevel', 'salaryMin', 'salaryMax', 'benefits', 'startDate', 'currency', 'salaryPeriod'];
              fields.forEach(f => {
                if (sanitizedData[f] !== undefined) {
                  newMetadata[f] = 'parsed';
                } else {
                  newMetadata[f] = 'missing';
                }
              });
              setImportMetadata(newMetadata);
              setParsedDataForReview(sanitizedData);
              
              const currentValues = getValues();
              reset({
                ...currentValues,
                ...sanitizedData,
              });
            }} 
          />
        ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <TitleLocationRow register={register} control={control} errors={errors} importMetadata={importMetadata ?? undefined} />
          <ContractWorkArrangementRow control={control} errors={errors} importMetadata={importMetadata ?? undefined} />
          <JobFieldSeniorityRow control={control} errors={errors} importMetadata={importMetadata ?? undefined} />
          <SalaryRangeRow register={register} errors={errors} importMetadata={importMetadata ?? undefined} />
          <CurrencyPeriodRow control={control} errors={errors} disabled={!isSalaryProvided} importMetadata={importMetadata ?? undefined} />

          {/* Row 6: Start Date */}
          <div className="grid grid-cols-2 gap-4">
            <Field data-invalid={!!errors.startDate}>
              <FieldLabel htmlFor="startDate" className={FIELD_LABEL_CLS}>
                Start Date <ImportStatusPill status={importMetadata?.startDate} />
              </FieldLabel>
              <Controller
                name="startDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    value={field.value as string | undefined}
                    onChange={field.onChange}
                    triggerClassName={INPUT_CLS}
                  />
                )}
              />
              <FieldError className="text-red-700">{errors.startDate?.message}</FieldError>
            </Field>
          </div>

          {/* Row 7: Description */}
          <Field data-invalid={!!errors.description}>
            <FieldLabel htmlFor="description" requiredMarking className={FIELD_LABEL_CLS}>
              Description <ImportStatusPill status={importMetadata?.description} />
            </FieldLabel>
            <textarea
              {...register('description')}
              id="description"
              rows={5}
              className={INPUT_CLS}
            />
            <FieldError className="text-red-700">{errors.description?.message}</FieldError>
          </Field>

          {/* Row 8: Benefits */}
          <Field data-invalid={!!errors.benefits}>
            <FieldLabel htmlFor="benefits" className={FIELD_LABEL_CLS}>
              Benefits (comma separated) <ImportStatusPill status={importMetadata?.benefits} />
            </FieldLabel>
            <input {...register('benefits')} id="benefits" className={INPUT_CLS} />
            <FieldError className="text-red-700">{errors.benefits?.message}</FieldError>
          </Field>

          <div className="flex gap-3">
            <button type="button" onClick={handleCancel} className={cn(GHOST_BTN_CLS, 'flex-1')}>
              Cancel
            </button>
            <button type="submit" disabled={isPending} className={cn(PRIMARY_BTN_CLS, 'flex-1')}>
              {isEditMode
                ? isPending
                  ? 'Saving…'
                  : 'Save changes'
                : isPending
                  ? 'Creating…'
                  : 'Create Posting'}
            </button>
          </div>
        </form>
        )}
      </div>

      {/* Applicant View Preview and Parse Review */}
      <div className="mt-8 lg:mt-0 flex flex-col gap-6">
        <div className={cn(importMetadata ? "" : "lg:sticky lg:top-8")}>
          <p className="font-display text-smoke mb-3 text-xs tracking-widest uppercase">
            [ Applicant View Preview ]
          </p>
          <JobPostingPreview
            title={preview.title}
            description={preview.description}
            location={preview.location}
            contractType={preview.contractType}
            workArrangement={preview.workArrangement}
            jobField={preview.jobField}
            seniorityLevel={preview.seniorityLevel}
            salaryMin={salaryMin as number | undefined}
            salaryMax={salaryMax as number | undefined}
            currency={preview.currency}
            salaryPeriod={preview.salaryPeriod}
            startDate={preview.startDate}
            benefits={preview.benefits}
          />
        </div>
        
        {importMetadata && parsedDataForReview && (
          <div className="lg:sticky lg:top-8 z-10">
            <JobPostingParseReview metadata={importMetadata} parsedData={parsedDataForReview} />
          </div>
        )}
      </div>


      <ConfirmDiscardDialog
        isOpen={discardOpen}
        localStorageKey="tenure:confirm-discard-posting"
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => {
          setDiscardOpen(false);
          navigate('/company/postings');
        }}
      />
    </div>
  );
}