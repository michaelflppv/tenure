/**
 * @fileoverview Express Router definition for the `/api/v1/companies` endpoint group.
 */

import { Router } from 'express';
import {
  getCompanyProfileController,
  getCompanyJobPostingsController,
  getCompanyNewsController,
  getCompanyNewsSummaryController,
} from '../controllers/jobPosting.controller.js';
import { updateCompanyProfileController } from '../controllers/auth.controller.js';
import {
  getCompanyKpiController,
  getCompanyFunnelController,
  getPostingPerformanceController,
  getGeographicDemandController,
  getCategoryDemandController,
  getApplicationTrendController,
  getWorkModePreferenceController,
  getPostingWorkModeController,
  getPostingDrillDownController,
} from '../controllers/analytics.controller.js';
import {
  checkAuthentication,
  optionalAuthentication,
  requireRole,
  requirePremium,
  attachSubscription,
  allowApplicantOrOwningCompany,
  requirePremiumUnlessOwningCompany,
  requireCompanyOwnership,
} from '../middlewares.js';
import { UserRole } from '../types/enums.js';

export const companyRouter = Router();

/** GET /api/v1/companies/:companyId/profile — public; :companyId is the company User _id */
companyRouter.get('/:companyId/profile', getCompanyProfileController);

/** GET /api/v1/companies/:companyId/job-postings — public; :companyId is the company User _id */
companyRouter.get(
  '/:companyId/job-postings',
  optionalAuthentication,
  getCompanyJobPostingsController,
);

/** GET /api/v1/companies/:companyId/news — Applicant (Free-tier count limited) or the owning Company (unlimited); returns news articles for the company */
companyRouter.get(
  '/:companyId/news',
  checkAuthentication,
  allowApplicantOrOwningCompany(),
  attachSubscription(),
  getCompanyNewsController,
);

/** GET /api/v1/companies/:companyId/news/summary — Premium Applicant or the owning Company; returns AI news summary */
companyRouter.get(
  '/:companyId/news/summary',
  checkAuthentication,
  allowApplicantOrOwningCompany(),
  requirePremiumUnlessOwningCompany(),
  getCompanyNewsSummaryController,
);

/** PATCH /api/v1/companies/profile — protected, updates the authenticated company's profile */
companyRouter.patch(
  '/profile',
  checkAuthentication,
  requireRole(UserRole.Company),
  updateCompanyProfileController,
);

/** GET /api/v1/companies/:companyId/analytics/kpi — company-only, Premium-only; aggregated KPI counts */
companyRouter.get(
  '/:companyId/analytics/kpi',
  checkAuthentication,
  requireRole(UserRole.Company),
  requireCompanyOwnership(),
  requirePremium(),
  getCompanyKpiController,
);

/** GET /api/v1/companies/:companyId/analytics/funnel — company-only, Premium-only; stage counts and conversion rates */
companyRouter.get(
  '/:companyId/analytics/funnel',
  checkAuthentication,
  requireRole(UserRole.Company),
  requireCompanyOwnership(),
  requirePremium(),
  getCompanyFunnelController,
);

/** GET /api/v1/companies/:companyId/analytics/postings — company-only, Premium-only; per-posting performance metrics */
companyRouter.get(
  '/:companyId/analytics/postings',
  checkAuthentication,
  requireRole(UserRole.Company),
  requireCompanyOwnership(),
  requirePremium(),
  getPostingPerformanceController,
);

/** GET /api/v1/companies/:companyId/analytics/demand/geographic — company-only, Premium-only; geographic demand breakdown */
companyRouter.get(
  '/:companyId/analytics/demand/geographic',
  checkAuthentication,
  requireRole(UserRole.Company),
  requirePremium(),
  getGeographicDemandController,
);

/** GET /api/v1/companies/:companyId/analytics/demand/category — company-only, Premium-only; category demand breakdown */
companyRouter.get(
  '/:companyId/analytics/demand/category',
  checkAuthentication,
  requireRole(UserRole.Company),
  requirePremium(),
  getCategoryDemandController,
);

/** GET /api/v1/companies/:companyId/analytics/trend — company-only, Premium-only; time-series of application activity */
companyRouter.get(
  '/:companyId/analytics/trend',
  checkAuthentication,
  requireRole(UserRole.Company),
  requireCompanyOwnership(),
  requirePremium(),
  getApplicationTrendController,
);

/** GET /api/v1/companies/:companyId/analytics/work-mode — company-only, Premium-only; work arrangement preference breakdown */
companyRouter.get(
  '/:companyId/analytics/work-mode',
  checkAuthentication,
  requireRole(UserRole.Company),
  requireCompanyOwnership(),
  requirePremium(),
  getWorkModePreferenceController,
);

/** GET /api/v1/companies/:companyId/analytics/postings/:postingId/work-mode — company-only, Premium-only; per-posting work mode breakdown */
companyRouter.get(
  '/:companyId/analytics/postings/:postingId/work-mode',
  checkAuthentication,
  requireRole(UserRole.Company),
  requireCompanyOwnership(),
  requirePremium(),
  getPostingWorkModeController,
);

/** GET /api/v1/companies/:companyId/analytics/postings/:postingId/drill-down — company-only, Premium-only; per-posting funnel + trends + work mode */
companyRouter.get(
  '/:companyId/analytics/postings/:postingId/drill-down',
  checkAuthentication,
  requireRole(UserRole.Company),
  requireCompanyOwnership(),
  requirePremium(),
  getPostingDrillDownController,
);
