import type { ApplicationStage } from '@/models/application';
import type { ContractType, WorkArrangement } from '@/models/jobPosting';
import type { LocationValue } from '@/models/location';

export interface ComparisonRole {
  id: string;
  title: string;
  companyName: string;
  stage: ApplicationStage;
  location: LocationValue;
  workArrangement: WorkArrangement | null;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string | null;
  benefits: string[];
  contractType: ContractType | null;
}
