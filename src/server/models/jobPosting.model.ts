/**
 * @fileoverview Mongoose schema and model for the JobPosting document.
 *
 * Represents an open role that a company publishes on the platform and that
 * applicants discover through the matching panel.
 */

import mongoose, { type Document, Schema } from 'mongoose';
import { ContractType, WorkArrangement, ImportSource, JobPostingStatus, JobField, SeniorityLevel, SalaryPeriod } from '../types/enums.js';
import type { LocationValue } from '../types/location.js';

/**
 * TypeScript interface for a persisted JobPosting document.
 */
export interface IJobPosting extends Document {
  /** Descriptive title of the role; displayed in search results and the posting detail view. */
  title: string;
  /** Full job description including responsibilities and qualifications. */
  description: string;
  /** City or country where the role is based. */
  location: LocationValue;
  /** Minimum salary offered. Optional; omit for undisclosed salary ranges. */
  salaryMin?: number;
  /** Maximum salary offered. Optional; omit for undisclosed salary ranges. */
  salaryMax?: number;
  /** ISO 4217 three-letter currency code (e.g. 'EUR'). Defaults to 'EUR'. */
  currency?: string;
  /** Pay period for the salary figures (Yearly / Monthly / Hourly). */
  salaryPeriod?: SalaryPeriod;
  /** Employment contract classification for this role. */
  contractType: ContractType;
  /** Physical presence requirement for this role. */
  workArrangement: WorkArrangement;
  /** List of benefits offered (e.g. 'Health insurance', 'Remote equipment budget'). */
  benefits: string[];
  /** Functional area / industry classification for this role. */
  jobField?: JobField;
  /** Experience-level requirement for this role. */
  seniorityLevel?: SeniorityLevel;
  /** Intended start date for the role. Optional. */
  startDate?: Date;
  /** Source format if this posting was created via document import. Optional. */
  importSource?: ImportSource;
  /** Lifecycle state of the posting; controls applicant visibility. */
  status: JobPostingStatus;
  /** Reference to the {@link CompanyProfile} document of the company that owns this posting. */
  companyId: mongoose.Types.ObjectId;
  /** Timestamp of document creation. */
  createdAt: Date;
  /**
   * Expiration date of an active job promotion. When this date is in the future
   * the posting is considered promoted. Written by the payment fulfillment
   * service; `null` / absent means the posting is not currently promoted.
   */
  promotedUntil?: Date;
}

const JobPostingSchema = new Schema<IJobPosting>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    location: { type: Schema.Types.Mixed, required: true },
    salaryMin: { type: Number },
    salaryMax: { type: Number },
    currency: {
      type: String,
      default: 'EUR',
      validate: {
        validator: function (this: IJobPosting, value: string | undefined): boolean {
          const hasSalary = this.salaryMin !== undefined || this.salaryMax !== undefined;
          return !(hasSalary && !value);
        },
        message: 'currency is required when salaryMin or salaryMax is provided',
      },
    },
    salaryPeriod: { type: String, enum: Object.values(SalaryPeriod) },
    contractType: { type: String, enum: Object.values(ContractType), required: true },
    workArrangement: { type: String, enum: Object.values(WorkArrangement), required: true },
    benefits: { type: [String], default: [] },
    jobField: { type: String, enum: Object.values(JobField) },
    seniorityLevel: { type: String, enum: Object.values(SeniorityLevel) },
    startDate: { type: Date },
    importSource: { type: String, enum: Object.values(ImportSource) },
    status: {
      type: String,
      enum: Object.values(JobPostingStatus),
      required: true,
      default: JobPostingStatus.Draft,
    },
    companyId: { type: Schema.Types.ObjectId, ref: 'CompanyProfile', required: true },
    createdAt: { type: Date, default: Date.now },
    promotedUntil: { type: Date },
  },
  {
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

JobPostingSchema.index({ companyId: 1, status: 1 });
JobPostingSchema.index({ status: 1 });
JobPostingSchema.index({ promotedUntil: 1 });

export const JobPosting = mongoose.model<IJobPosting>('JobPosting', JobPostingSchema);
