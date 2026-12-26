/**
 * @fileoverview Display-formatting utilities for the job-comparison feature.
 */

import {
  CONTRACT_TYPE_LABELS,
  WORK_ARRANGEMENT_LABELS,
  type ContractType,
  type WorkArrangement,
} from '@/models/jobPosting';

/** Converts a contract type into its display label. */
export function formatContractType(contractType: ContractType | null | undefined): string | null {
  if (!contractType) return null;
  return CONTRACT_TYPE_LABELS[contractType];
}

/** Converts a work arrangement into its display label. */
export function formatWorkArrangement(
  workArrangement: WorkArrangement | null | undefined,
): string | null {
  if (!workArrangement) return null;
  return WORK_ARRANGEMENT_LABELS[workArrangement];
}

/** Formats salary ranges as display string. */
export function formatSalary(
  salaryMin: number | null | undefined,
  salaryMax: number | null | undefined,
  currency?: string | null,
): string | null {
  const salaryCurrency = currency ?? 'EUR';

  if (salaryMin && salaryMax)
    return `${salaryCurrency}${formatSalaryAmount(salaryMin)} - ${salaryCurrency}${formatSalaryAmount(salaryMax)}`;
  if (salaryMin) return `${salaryCurrency}${formatSalaryAmount(salaryMin)}`;
  if (salaryMax) return `Up to ${salaryCurrency}${formatSalaryAmount(salaryMax)}`;
  return null;
}

/** Abbreviates amounts >= 1000 with a "k" suffix. */
function formatSalaryAmount(value: number) {
  if (value >= 1000) return `${value / 1000}k`;
  return String(value);
}
