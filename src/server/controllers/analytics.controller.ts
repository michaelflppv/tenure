/**
 * @fileoverview HTTP request handlers for the analytics endpoint group.
 */

import { type Request, type Response, type NextFunction } from 'express';
import {
  getCompanyKpiFull,
  getCompanyFunnel,
  getPostingPerformance,
  getGeographicDemand,
  getCategoryDemand,
  getApplicationTrend,
  getWorkModePreference,
  getWorkModePreferenceByPosting,
  getPostingDrillDown,
  type AnalyticsPeriod,
} from '../services/analytics.service.js';
import { requireObjectIdParam } from '../utils/db.js';

/**
 * Handles `GET /api/v1/companies/:companyId/analytics/kpi?period=30d`.
 *
 * Returns top-bar KPI numbers (views, tracked, conversion rates, median days to apply).
 *
 * @param req   Request with `:companyId` param and optional `period` query (`30d` | `90d` | `12m`).
 * @param res   Sends HTTP 200 with `{ data: CompanyKpiFull, error: null }`.
 * @param next  Receives any unexpected errors.
 */
export async function getCompanyKpiController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const companyId = requireObjectIdParam(req.params.companyId, 'companyId');
    const period = (req.query.period as AnalyticsPeriod) ?? '30d';
    const kpi = await getCompanyKpiFull(companyId, period);
    res.status(200).json({ data: kpi, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/companies/:companyId/analytics/funnel?period=30d`.
 *
 * Returns candidate stage counts (Saved, Applied, Interview, Offer) and the
 * inter-stage conversion rates for the funnel panel.
 *
 * @param req   Request with `:companyId` param and optional `period` query (`30d` | `90d` | `12m`).
 * @param res   Sends HTTP 200 with `{ data: CompanyFunnelData, error: null }`.
 * @param next  Receives any unexpected errors.
 */
export async function getCompanyFunnelController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const companyId = requireObjectIdParam(req.params.companyId, 'companyId');
    const period = (req.query.period as AnalyticsPeriod) ?? '30d';
    const funnel = await getCompanyFunnel(companyId, period);
    res.status(200).json({ data: funnel, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/companies/:companyId/analytics/postings?period=30d`.
 *
 * Returns per-posting performance metrics (views, tracked, applied, conversion
 * rates, average days to apply) for the posting performance table.
 *
 * @param req   Request with `:companyId` param and optional `period` query (`30d` | `90d` | `12m`).
 * @param res   Sends HTTP 200 with `{ data: PostingPerformanceItem[], error: null }`.
 * @param next  Receives any unexpected errors.
 */
export async function getPostingPerformanceController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const companyId = requireObjectIdParam(req.params.companyId, 'companyId');
    const period = (req.query.period as AnalyticsPeriod) ?? '30d';
    const postings = await getPostingPerformance(companyId, period);
    res.status(200).json({ data: postings, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/companies/:companyId/analytics/demand/geographic?period=30d`.
 *
 * Returns top geographic demand based on tracked candidate interactions with
 * this company's postings.
 *
 * @param req   Request with `:companyId` param and optional `period` query (`30d` | `90d` | `12m`).
 * @param res   Sends HTTP 200 with `{ data: GeographicDemandItem[], error: null }`.
 * @param next  Receives any unexpected errors.
 */
export async function getGeographicDemandController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const companyId = requireObjectIdParam(req.params.companyId, 'companyId');
    const period = (req.query.period as AnalyticsPeriod) ?? '30d';
    const demand = await getGeographicDemand(companyId, period);
    res.status(200).json({ data: demand, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/companies/:companyId/analytics/demand/category?period=30d`.
 *
 * Returns top job category demand based on tracked candidate interactions
 * with this company's postings.
 *
 * @param req   Request with `:companyId` param and optional `period` query (`30d` | `90d` | `12m`).
 * @param res   Sends HTTP 200 with `{ data: CategoryDemandItem[], error: null }`.
 * @param next  Receives any unexpected errors.
 */
export async function getCategoryDemandController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const companyId = requireObjectIdParam(req.params.companyId, 'companyId');
    const period = (req.query.period as AnalyticsPeriod) ?? '30d';
    const demand = await getCategoryDemand(companyId, period);
    res.status(200).json({ data: demand, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/companies/:companyId/analytics/trend?period=30d`.
 *
 * Returns a time-series of application activity for the trend chart.
 * Grouped by day for 30d/90d, by month for 12m. Zero-filled for gaps.
 *
 * @param req   Request with `:companyId` param and optional `period` query (`30d` | `90d` | `12m`).
 * @param res   Sends HTTP 200 with `{ data: TrendPoint[], error: null }`.
 * @param next  Receives any unexpected errors.
 */
export async function getApplicationTrendController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const companyId = requireObjectIdParam(req.params.companyId, 'companyId');
    const period = (req.query.period as AnalyticsPeriod) ?? '30d';
    const trend = await getApplicationTrend(companyId, period);
    res.status(200).json({ data: trend, error: null });
  } catch (err) {
    next(err);
  }
}

export async function getWorkModePreferenceController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const companyId = requireObjectIdParam(req.params.companyId, 'companyId');
    const period = (req.query.period as AnalyticsPeriod) ?? '30d';
    const data = await getWorkModePreference(companyId, period);
    res.status(200).json({ data, error: null });
  } catch (err) {
    next(err);
  }
}

export async function getPostingWorkModeController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const postingId = requireObjectIdParam(req.params.postingId, 'postingId');
    const period = (req.query.period as AnalyticsPeriod) ?? '30d';
    const data = await getWorkModePreferenceByPosting(postingId, period);
    res.status(200).json({ data, error: null });
  } catch (err) {
    next(err);
  }
}

export async function getPostingDrillDownController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const postingId = requireObjectIdParam(req.params.postingId, 'postingId');
    const period = (req.query.period as AnalyticsPeriod) ?? '30d';
    const data = await getPostingDrillDown(postingId, period);
    res.status(200).json({ data, error: null });
  } catch (err) {
    next(err);
  }
}
