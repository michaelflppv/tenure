/** @fileoverview Applicant-facing preview card that mirrors how a job posting will render, styled to the landing-page design system. */

import type { ContractType, WorkArrangement, JobField, SeniorityLevel, SalaryPeriod } from '../models/jobPosting';
import {
  CONTRACT_TYPE_LABELS,
  WORK_ARRANGEMENT_LABELS,
  JOB_FIELD_LABELS,
  SENIORITY_LEVEL_LABELS,
  SALARY_PERIOD_LABELS,
} from '../models/jobPosting';
import { Card, CardContent } from './ui/card';
import type { LocationValue } from '@/models/location';
import { formatLocation } from '@/utils/formatLocation';
import { formatDate } from '@/utils/formatDate';

const currencySymbols: Record<string, string> = {
  EUR: '€',
  USD: '$',
};

interface MetaItemProps {
  label: string;
  value: string;
}

/**
 * Renders a single labelled metadata chip (contract type, salary, etc.) using
 * the landing-page ink/muted tokens instead of iconography.
 */
function MetaItem({ label, value }: MetaItemProps) {
  return (
    <div className="border-border bg-paper rounded-sm border px-2.5 py-1.5">
      <span className="font-display block text-[9px] tracking-widest text-[#616161] uppercase">
        {label}
      </span>
      <span className="block truncate text-xs font-medium text-[#121212]">{value}</span>
    </div>
  );
}

export interface JobPostingPreviewProps {
  title?: string;
  description?: string;
  location?: LocationValue;
  contractType?: ContractType;
  workArrangement?: WorkArrangement;
  jobField?: JobField;
  seniorityLevel?: SeniorityLevel;
  salaryMin?: number | string;
  salaryMax?: number | string;
  currency?: string;
  salaryPeriod?: SalaryPeriod;
  startDate?: string;
  benefits?: string | string[];
}

/**
 * Reactive read-only card that reflects the current create/edit form values as
 * an applicant would see them. Derives salary, benefit list and start-date
 * display strings from the passed props and gracefully handles empty state.
 */
export function JobPostingPreview({
  title,
  description,
  location,
  contractType,
  workArrangement,
  jobField,
  seniorityLevel,
  salaryMin,
  salaryMax,
  currency,
  salaryPeriod,
  startDate,
  benefits,
}: JobPostingPreviewProps) {
  const locationLabel = formatLocation(location);

  const sMin = typeof salaryMin === 'number' ? salaryMin : Number(salaryMin);
  const sMax = typeof salaryMax === 'number' ? salaryMax : Number(salaryMax);
  const hasSalary = !isNaN(sMin) && sMin > 0 && !isNaN(sMax) && sMax > 0;

  const benefitList: string[] = Array.isArray(benefits)
    ? benefits
    : benefits
      ? benefits
          .split(',')
          .map(b => b.trim())
          .filter(Boolean)
      : [];

  const formattedStartDate = startDate ? formatDate(startDate) : null;

  // `salaryPeriod` can arrive from the PDF-import parser as a value outside the
  // SalaryPeriod enum, so the label lookup can miss; guard before formatting to
  // avoid dereferencing `undefined` during render.
  const periodRaw = salaryPeriod ? SALARY_PERIOD_LABELS[salaryPeriod] : undefined;
  const periodLabel = typeof periodRaw === 'string' ? periodRaw.toLowerCase() : undefined;
  const salaryString = hasSalary
    ? `${currency ? (currencySymbols[currency] ?? currency) : '€'}${sMin.toLocaleString()} – ${sMax.toLocaleString()}${periodLabel ? ` ${periodLabel}` : ''}`
    : null;

  const hasAnyContent = !!(
    title ||
    description ||
    locationLabel ||
    contractType ||
    workArrangement ||
    jobField ||
    seniorityLevel ||
    hasSalary ||
    formattedStartDate ||
    benefitList.length > 0
  );

  return (
    <Card className="bg-card border-border h-fit overflow-hidden rounded-lg border">
      {/* Accent bar in landing-page primary */}
      <div className="h-1 bg-[#3B71CA]" />

      <CardContent className="space-y-4 p-5">
        {/* Header */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-lg leading-snug font-semibold tracking-tight text-[#121212]">
              {title || 'Untitled Position'}
            </h3>
            <span className="font-display border-border shrink-0 rounded-sm border px-2 py-0.5 text-[9px] tracking-widest text-[#3B71CA] uppercase">
              Preview
            </span>
          </div>

          {locationLabel && (
            <p className="mt-1 text-xs font-medium text-[#616161]">{locationLabel}</p>
          )}
        </div>

        {/* Metadata chips */}
        {(contractType || workArrangement || formattedStartDate || salaryString) && (
          <div className="grid grid-cols-2 gap-2">
            {contractType && <MetaItem label="Contract" value={CONTRACT_TYPE_LABELS[contractType]} />}
            {workArrangement && <MetaItem label="Arrangement" value={WORK_ARRANGEMENT_LABELS[workArrangement]} />}
            {formattedStartDate && <MetaItem label="Start Date" value={formattedStartDate} />}
            {salaryString && <MetaItem label="Salary" value={salaryString} />}
          </div>
        )}

        {/* Classification tags */}
        {(jobField || seniorityLevel) && (
          <div className="flex flex-wrap gap-1.5">
            {jobField && (
              <span className="font-display border-border bg-paper rounded-sm border px-2 py-0.5 text-[10px] tracking-widest text-[#121212] uppercase">
                {JOB_FIELD_LABELS[jobField]}
              </span>
            )}
            {seniorityLevel && (
              <span className="font-display border-border bg-paper rounded-sm border px-2 py-0.5 text-[10px] tracking-widest text-[#121212] uppercase">
                {SENIORITY_LEVEL_LABELS[seniorityLevel]}
              </span>
            )}
          </div>
        )}

        {/* Description */}
        {description && (
          <div className="border-border border-t pt-3">
            <h4 className="font-display mb-1 text-[10px] tracking-widest text-[#616161] uppercase">Description</h4>
            <p className="max-h-48 overflow-y-auto pr-1 text-xs leading-relaxed whitespace-pre-wrap text-[#616161]">
              {description}
            </p>
          </div>
        )}

        {/* Benefits */}
        {benefitList.length > 0 && (
          <div className="border-border border-t pt-3">
            <h4 className="font-display mb-1.5 text-[10px] tracking-widest text-[#616161] uppercase">Benefits</h4>
            <div className="flex flex-wrap gap-1.5">
              {benefitList.map((benefit, i) => (
                <span
                  key={i}
                  className="border-border bg-paper rounded-sm border px-2 py-0.5 text-xs text-[#121212]"
                >
                  {benefit}
                </span>
              ))}
            </div>
          </div>
        )}

        {!hasAnyContent && (
          <div className="py-6 text-center">
            <p className="text-xs text-[#616161] italic">Fill in the form to see a preview of your job posting.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
