import { z } from 'zod';
import type { LocationValue } from '@/models/location';

export const ContractType = {
  FullTime: 'FullTime',
  PartTime: 'PartTime',
  Internship: 'Internship',
  WorkingStudent: 'WorkingStudent',
  Contract: 'Contract',
} as const;
export type ContractType = (typeof ContractType)[keyof typeof ContractType];

export const CONTRACT_TYPES = [
  ContractType.FullTime,
  ContractType.PartTime,
  ContractType.Internship,
  ContractType.WorkingStudent,
  ContractType.Contract,
] as const;

/** Checks whether a raw string is a valid contract type value. */
export function isContractType(value: string): value is ContractType {
  return CONTRACT_TYPES.some(type => type === value);
}

export const WorkArrangement = {
  OnSite: 'OnSite',
  Remote: 'Remote',
  Hybrid: 'Hybrid',
} as const;
export type WorkArrangement = (typeof WorkArrangement)[keyof typeof WorkArrangement];

export const WORK_ARRANGEMENTS = [
  WorkArrangement.OnSite,
  WorkArrangement.Remote,
  WorkArrangement.Hybrid,
] as const;

/** Checks whether a raw string is a valid work arrangement value. */
export function isWorkArrangement(value: string): value is WorkArrangement {
  return WORK_ARRANGEMENTS.some(arrangement => arrangement === value);
}

/** Human-readable labels for ContractType values. */
export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  [ContractType.FullTime]: 'Full-time',
  [ContractType.PartTime]: 'Part-time',
  [ContractType.Internship]: 'Internship',
  [ContractType.WorkingStudent]: 'Working Student',
  [ContractType.Contract]: 'Contract',
};

/** Human-readable labels for WorkArrangement values. */
export const WORK_ARRANGEMENT_LABELS: Record<WorkArrangement, string> = {
  [WorkArrangement.OnSite]: 'On-site',
  [WorkArrangement.Remote]: 'Remote',
  [WorkArrangement.Hybrid]: 'Hybrid',
};

export const JobField = {
  IT: 'IT',
  Marketing: 'Marketing',
  HR: 'HR',
  Consulting: 'Consulting',
  ProductManagement: 'ProductManagement',
  Finance: 'Finance',
  Sales: 'Sales',
  Design: 'Design',
  Operations: 'Operations',
  Other: 'Other',
} as const;
export type JobField = (typeof JobField)[keyof typeof JobField];

export const JOB_FIELDS = Object.values(JobField) as JobField[];

export const JOB_FIELD_LABELS: Record<JobField, string> = {
  [JobField.IT]: 'IT',
  [JobField.Marketing]: 'Marketing',
  [JobField.HR]: 'HR',
  [JobField.Consulting]: 'Consulting',
  [JobField.ProductManagement]: 'Product Management',
  [JobField.Finance]: 'Finance',
  [JobField.Sales]: 'Sales',
  [JobField.Design]: 'Design',
  [JobField.Operations]: 'Operations',
  [JobField.Other]: 'Other',
};

export const SeniorityLevel = {
  Internship: 'Internship',
  EntryLevel: 'EntryLevel',
  Junior: 'Junior',
  MidLevel: 'MidLevel',
  Senior: 'Senior',
  Lead: 'Lead',
  Manager: 'Manager',
  Director: 'Director',
  Other: 'Other',
} as const;
export type SeniorityLevel = (typeof SeniorityLevel)[keyof typeof SeniorityLevel];

export const SENIORITY_LEVELS = Object.values(SeniorityLevel) as SeniorityLevel[];

export const SENIORITY_LEVEL_LABELS: Record<SeniorityLevel, string> = {
  [SeniorityLevel.Internship]: 'Internship',
  [SeniorityLevel.EntryLevel]: 'Entry Level',
  [SeniorityLevel.Junior]: 'Junior',
  [SeniorityLevel.MidLevel]: 'Mid Level',
  [SeniorityLevel.Senior]: 'Senior',
  [SeniorityLevel.Lead]: 'Lead',
  [SeniorityLevel.Manager]: 'Manager',
  [SeniorityLevel.Director]: 'Director',
  [SeniorityLevel.Other]: 'Other',
};

export const SalaryPeriod = {
  Yearly: 'Yearly',
  Monthly: 'Monthly',
  Hourly: 'Hourly',
} as const;
export type SalaryPeriod = (typeof SalaryPeriod)[keyof typeof SalaryPeriod];

export const SALARY_PERIODS = Object.values(SalaryPeriod) as SalaryPeriod[];

export const SALARY_PERIOD_LABELS: Record<SalaryPeriod, string> = {
  [SalaryPeriod.Yearly]: 'Yearly',
  [SalaryPeriod.Monthly]: 'Monthly',
  [SalaryPeriod.Hourly]: 'Hourly',
};

export const ImportSource = {
  TXT: 'TXT',
  Docs: 'Docs',
  PDF: 'PDF',
} as const;
export type ImportSource = (typeof ImportSource)[keyof typeof ImportSource];

export const Currency = {
  EUR: 'EUR',
  USD: 'USD',
} as const;
export type Currency = (typeof Currency)[keyof typeof Currency];

/** Human-readable labels for Currency values. */
export const CURRENCY_LABELS: Record<Currency, string> = {
  [Currency.EUR]: 'Euro (€)',
  [Currency.USD]: 'Dollar ($)',
};

export const JobPostingStatus = {
  Draft: 'Draft',
  Active: 'Active',
  Closed: 'Closed',
  Archived: 'Archived',
} as const;
export type JobPostingStatus = (typeof JobPostingStatus)[keyof typeof JobPostingStatus];

export interface JobPosting {
  id: string;
  title: string;
  description: string;
  location: LocationValue;
  salaryMin?: number;
  salaryMax?: number;
  currency?: Currency;
  salaryPeriod?: SalaryPeriod;
  contractType: ContractType;
  workArrangement: WorkArrangement;
  jobField?: JobField;
  seniorityLevel?: SeniorityLevel;
  benefits: string[];
  startDate?: string;
  importSource?: ImportSource;
  status: JobPostingStatus;
  companyId: string;
  createdAt: string;
  promotedUntil?: string;
}

export interface PublicJobPosting {
  id: string;
  title: string;
  description?: string;
  companyId: string;
  companyName: string;
  location?: LocationValue;
  contractType?: ContractType;
  workArrangement?: WorkArrangement;
  jobField?: JobField;
  seniorityLevel?: SeniorityLevel;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  salaryPeriod?: SalaryPeriod;
  benefits?: string[];
  startDate?: string;
  importSource?: ImportSource;
  status?: JobPostingStatus;
  createdAt?: string;
  isPromoted: boolean;
}

export type JobPostingDetail = PublicJobPosting;

export interface PostingFilters {
  query?: string;
  location?: string;
  contractType?: ContractType;
  workArrangement?: WorkArrangement;
  salaryMin?: number;
  salaryMax?: number;
}

/** Client-side sort order for job posting lists. */
export const PostingSortField = {
  Default: 'default',
  SalaryDesc: 'salary_desc',
  SalaryAsc: 'salary_asc',
  TitleAsc: 'title_asc',
} as const;
export type PostingSortField = (typeof PostingSortField)[keyof typeof PostingSortField];

/** Human-readable labels for each sort option. */
export const POSTING_SORT_LABELS: Record<PostingSortField, string> = {
  default: 'Default',
  salary_desc: 'Salary (High → Low)',
  salary_asc: 'Salary (Low → High)',
  title_asc: 'Title (A → Z)',
};

const LocationObjectSchema = z
  .object({
    city: z.string().min(1).optional(),
    country: z.string().min(1).optional(),
  })
  .refine(value => Boolean(value.city || value.country), {
    message: 'Location must include a city or country',
  });

const RequiredLocationSchema = z.union([
  z.string().trim().min(1, 'Location is required'),
  LocationObjectSchema,
]);

const emptyToUndefined = (val: unknown) => (val === '' || val === null ? undefined : val);

export const CreateJobPostingSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  location: RequiredLocationSchema,
  salaryMin: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0, 'Salary Min must be a positive number').optional(),
  ),
  salaryMax: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0, 'Salary Max must be a positive number').optional(),
  ),
  currency: z.preprocess(emptyToUndefined, z.enum(Currency).optional()),
  salaryPeriod: z.preprocess(emptyToUndefined, z.enum(SalaryPeriod).optional()),
  contractType: z.enum(ContractType),
  workArrangement: z.enum(WorkArrangement),
  jobField: z.preprocess(emptyToUndefined, z.enum(JobField).optional()),
  seniorityLevel: z.preprocess(emptyToUndefined, z.enum(SeniorityLevel).optional()),
  benefits: z.preprocess(emptyToUndefined, z.string().optional()),
  startDate: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date')
      .optional(),
  ),
  importSource: z.preprocess(emptyToUndefined, z.enum(ImportSource).optional()),
});

/** Input value shape of the create/edit job posting form. */
export type CreateJobPostingFormValues = z.input<typeof CreateJobPostingSchema>;
