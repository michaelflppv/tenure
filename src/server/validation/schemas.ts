/**
 * @fileoverview Zod schemas for all incoming request bodies.
 */

import { z } from 'zod';
import {
  ContractType,
  JobPostingStatus,
  UserRole,
  WorkArrangement,
  JobField,
  ImportSource,
  SeniorityLevel,
  SalaryPeriod,
} from '../types/enums.js';
import { requiredLocationValueSchema } from './location.validation.js';

/** Schema for 'POST /api/v1/auth/register'. */
export const registerSchema = z.object({
  email: z.email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  userRole: z.enum(UserRole),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  companyName: z.string().min(1).optional(),
  industry: z.string().min(1).optional(),
});

/** Schema for 'POST /api/v1/auth/login'. */
export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

/** Schema for 'POST /api/v1/auth/refresh'. */
export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

/** Schema for 'POST /api/v1/auth/forgot-password'. */
export const forgotPasswordSchema = z.object({
  email: z.email(),
});

/** Schema for 'POST /api/v1/auth/reset-password'. */
export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

/** Schema for 'POST /api/v1/job-posting'. */
export const createJobPostingSchema = z
  .object({
    title: z.string().min(1),
    description: z.string().min(1),
    location: requiredLocationValueSchema,
    salaryMin: z.number().optional(),
    salaryMax: z.number().optional(),
    currency: z.string().optional(),
    contractType: z.enum(ContractType),
    workArrangement: z.enum(WorkArrangement),
    benefits: z.array(z.string()).default([]),
    jobField: z.enum(JobField).optional(),
    seniorityLevel: z.enum(SeniorityLevel).optional(),
    salaryPeriod: z.enum(SalaryPeriod).optional(),
    importSource: z.enum(ImportSource).optional(),
    startDate: z.iso.date().optional(),
  })
  .refine(
    (data) => {
      const hasSalary = data.salaryMin !== undefined || data.salaryMax !== undefined;
      return !(hasSalary && !data.currency);
    },
    {
      message: 'currency is required when salaryMin or salaryMax is provided',
      path: ['currency'],
    },
  );

/** Schema for 'PUT /api/v1/job-posting/:id'. */
export const updateJobPostingSchema = z
  .object({
    title: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
    location: requiredLocationValueSchema.optional(),
    salaryMin: z.number().optional(),
    salaryMax: z.number().optional(),
    currency: z.string().optional(),
    contractType: z.enum(ContractType).optional(),
    workArrangement: z.enum(WorkArrangement).optional(),
    benefits: z.array(z.string()).optional(),
    jobField: z.enum(JobField).optional(),
    seniorityLevel: z.enum(SeniorityLevel).optional(),
    salaryPeriod: z.enum(SalaryPeriod).optional(),
    importSource: z.enum(ImportSource).optional(),
    startDate: z.iso.date().optional(),
    status: z.enum(JobPostingStatus).optional(),
  })
  .refine(
    (data) => {
      const hasSalary = data.salaryMin !== undefined || data.salaryMax !== undefined;
      return !(hasSalary && !data.currency);
    },
    {
      message: 'currency is required when salaryMin or salaryMax is provided',
      path: ['currency'],
    },
  );
