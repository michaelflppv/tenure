/**
 * @fileoverview Aggregation logic for company-level analytics.
 */

import { Types } from 'mongoose';
import { JobPosting, Application, PostingViewEvent } from '../models/index.js';
import { ApplicantStage, CompanyStage, JobField, WorkArrangement } from '../types/enums.js';
import { utcDayKey } from '../utils/date.utils.js';
import { getLocationDemandLabel, buildDemandItems } from '../utils/demandLabels.utils.js';

export type AnalyticsPeriod = '30d' | '90d' | '12m';

function getPeriodStartDate(period: AnalyticsPeriod): Date {
  const now = Date.now();
  if (period === '30d') return new Date(now - 30 * 24 * 60 * 60 * 1000);
  if (period === '90d') return new Date(now - 90 * 24 * 60 * 60 * 1000);
  return new Date(now - 365 * 24 * 60 * 60 * 1000);
}

function calcMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const raw =
    sorted.length % 2 === 0 ? (sorted[mid - 1]! + sorted[mid]!) / 2 : sorted[mid]!;
  return Math.round(raw * 10) / 10;
}

// ── Return types ──────────────────────────────────────────────────────────────

export interface CompanyKpiFull {
  totalTracked: number;
  totalViews: number;
  /** % of views that resulted in a tracking (Saved or beyond). */
  viewToTrack: number;
  /** % of views that resulted in an application (Applied or beyond). */
  viewToApply: number;
  /** Median days from posting publication to application submission. */
  medianDaysToApply: number;
  /** Most-viewed job category in the period. */
  topCategory: string;
}

export interface CompanyFunnelData {
  saved: number;
  applied: number;
  interview: number;
  offer: number;
  /** % of all tracked who moved to Applied. */
  trackToApply: number;
  /** % of Applied who moved to Interview. */
  applyToInterview: number;
  /** % of Interview who moved to Offer. */
  interviewToOffer: number;
}

export interface PostingPerformanceItem {
  postingId: string;
  title: string;
  views: number;
  tracked: number;
  applied: number;
  viewToTrack: number;
  viewToApply: number;
  avgDaysToApply: number;
}

export interface GeographicDemandItem {
  label: string;
  count: number;
  rate: number;
}

export interface CategoryDemandItem {
  label: string;
  count: number;
  rate: number;
}

interface DemandAggregationRow {
  location?: unknown;
  workArrangement?: WorkArrangement;
  jobField?: string;
}

// ── Service functions ─────────────────────────────────────────────────────────

/**
 * Returns the top-bar KPI numbers for a company's analytics dashboard.
 */
export async function getCompanyKpiFull(
  companyId: string,
  period: AnalyticsPeriod,
): Promise<CompanyKpiFull> {
  const startDate = getPeriodStartDate(period);

  const postings = await JobPosting.find({ companyId })
    .select('_id createdAt')
    .lean()
    .exec();
  const postingIds = postings.map(p => p._id);

  if (postingIds.length === 0) {
    return { totalTracked: 0, totalViews: 0, viewToTrack: 0, viewToApply: 0, medianDaysToApply: 0, topCategory: '—' };
  }

  const [totalTracked, totalViews, appliedApps, topCategoryResult] = await Promise.all([
    Application.countDocuments({
      jobPostingId: { $in: postingIds },
      updatedAt: { $gte: startDate },
    }),
    PostingViewEvent.countDocuments({
      jobPostingId: { $in: postingIds },
      viewedAt: { $gte: startDate },
    }),
    Application.find({
      jobPostingId: { $in: postingIds },
      companyStage: { $ne: null },
      submittedAt: { $exists: true, $ne: null, $gte: startDate },
    })
      .select('jobPostingId submittedAt')
      .lean()
      .exec(),
    PostingViewEvent.aggregate<{ _id: string; count: number }>([
      { $match: { jobPostingId: { $in: postingIds }, viewedAt: { $gte: startDate } } },
      { $group: { _id: '$jobCategory', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ]),
  ]);

  const appliedCount = appliedApps.length;
  const viewToTrack = totalViews > 0 ? Math.round((totalTracked / totalViews) * 1000) / 10 : 0;
  const viewToApply = totalViews > 0 ? Math.round((appliedCount / totalViews) * 1000) / 10 : 0;

  const postingMap = new Map(
    postings.map(p => [p._id.toString(), p.createdAt as Date]),
  );
  const daysToApply = appliedApps
    .map(a => {
      const postingCreatedAt = postingMap.get(a.jobPostingId.toString());
      if (!postingCreatedAt || !a.submittedAt) return null;
      return (a.submittedAt.getTime() - postingCreatedAt.getTime()) / 86400000;
    })
    .filter((d): d is number => d !== null && d >= 0);

  return {
    totalTracked,
    totalViews,
    viewToTrack,
    viewToApply,
    medianDaysToApply: calcMedian(daysToApply),
    topCategory: topCategoryResult[0]?._id ?? '—',
  };
}

/**
 * Returns stage counts and inter-stage conversion rates for the funnel panel.
 */
export async function getCompanyFunnel(
  companyId: string,
  period: AnalyticsPeriod,
): Promise<CompanyFunnelData> {
  const startDate = getPeriodStartDate(period);

  const postings = await JobPosting.find({ companyId }).select('_id').lean().exec();
  const postingIds = postings.map(p => p._id);

  if (postingIds.length === 0) {
    return { saved: 0, applied: 0, interview: 0, offer: 0, trackToApply: 0, applyToInterview: 0, interviewToOffer: 0 };
  }

  const [counts] = await Application.aggregate<{
    saved: number; applied: number; interview: number; offer: number;
  }>([
    { $match: { jobPostingId: { $in: postingIds }, updatedAt: { $gte: startDate } } },
    {
      $group: {
        _id: null,
        // Saved: applicant saved but hasn't submitted — applicantStage is the tracker
        saved: { $sum: { $cond: [{ $eq: ['$applicantStage', ApplicantStage.Saved] }, 1, 0] } },
        // Applied: company received the submission (companyStage was set)
        applied: {
          $sum: {
            $cond: [
              { $in: ['$companyStage', [CompanyStage.New, CompanyStage.Reviewing]] },
              1, 0,
            ],
          },
        },
        // Interview: company actively advanced the candidate
        interview: { $sum: { $cond: [{ $eq: ['$companyStage', CompanyStage.Interview] }, 1, 0] } },
        // Offer: company extended an offer
        offer: { $sum: { $cond: [{ $eq: ['$companyStage', CompanyStage.Offer] }, 1, 0] } },
      },
    },
  ]);

  const saved = counts?.saved ?? 0;
  const applied = counts?.applied ?? 0;
  const interview = counts?.interview ?? 0;
  const offer = counts?.offer ?? 0;

  // Cumulative denominators: someone at Interview has also "applied", so rates stay meaningful
  const totalApplied = applied + interview + offer;
  const totalTracked = saved + totalApplied;
  const trackToApply = totalTracked > 0 ? Math.round((totalApplied / totalTracked) * 1000) / 10 : 0;
  const applyToInterview = totalApplied > 0 ? Math.round(((interview + offer) / totalApplied) * 1000) / 10 : 0;
  const interviewToOffer = (interview + offer) > 0 ? Math.round((offer / (interview + offer)) * 1000) / 10 : 0;

  return { saved, applied, interview, offer, trackToApply, applyToInterview, interviewToOffer };
}

/**
 * Returns per-posting performance metrics for the table panel.
 */
export async function getPostingPerformance(
  companyId: string,
  period: AnalyticsPeriod,
): Promise<PostingPerformanceItem[]> {
  const startDate = getPeriodStartDate(period);

  const postings = await JobPosting.find({ companyId })
    .select('_id title createdAt')
    .lean()
    .exec();
  if (postings.length === 0) return [];

  const postingIds = postings.map(p => p._id);

  const [viewCounts, applications] = await Promise.all([
    PostingViewEvent.aggregate<{ _id: Types.ObjectId; count: number }>([
      { $match: { jobPostingId: { $in: postingIds }, viewedAt: { $gte: startDate } } },
      { $group: { _id: '$jobPostingId', count: { $sum: 1 } } },
    ]),
    Application.find({
      jobPostingId: { $in: postingIds },
      updatedAt: { $gte: startDate },
    })
      .select('jobPostingId applicantStage companyStage submittedAt')
      .lean()
      .exec(),
  ]);

  const viewMap = new Map(viewCounts.map(v => [v._id.toString(), v.count]));

  return postings.map(posting => {
    const id = posting._id.toString();
    const postingApps = applications.filter(a => a.jobPostingId.toString() === id);
    const views = viewMap.get(id) ?? 0;
    const tracked = postingApps.length;
    const appliedApps = postingApps.filter(a => a.companyStage != null);
    const applied = appliedApps.length;

    const daysToApply = appliedApps
      .filter(a => a.submittedAt)
      .map(a => (a.submittedAt!.getTime() - (posting.createdAt as Date).getTime()) / 86400000)
      .filter(d => d >= 0);
    const avgDaysToApply =
      daysToApply.length > 0
        ? Math.round((daysToApply.reduce((s, d) => s + d, 0) / daysToApply.length) * 10) / 10
        : 0;

    return {
      postingId: id,
      title: posting.title,
      views,
      tracked,
      applied,
      viewToTrack: views > 0 ? Math.round((tracked / views) * 1000) / 10 : 0,
      viewToApply: views > 0 ? Math.round((applied / views) * 1000) / 10 : 0,
      avgDaysToApply,
    };
  });
}

/**
 * Returns where candidates are engaging with this company's postings.
 *
 * Demand is measured from Application documents (Saved and beyond) for this
 * company's postings in the selected period, then grouped by the posting's
 * existing location/workArrangement fields.
 */
export async function getGeographicDemand(
  companyId: string,
  period: AnalyticsPeriod,
): Promise<GeographicDemandItem[]> {
  const startDate = getPeriodStartDate(period);

  const rows = await Application.aggregate<
    Pick<DemandAggregationRow, 'location' | 'workArrangement'>
  >([
    { $match: { updatedAt: { $gte: startDate } } },
    {
      $lookup: {
        from: 'jobpostings',
        localField: 'jobPostingId',
        foreignField: '_id',
        as: 'posting',
      },
    },
    { $unwind: '$posting' },
    { $match: { 'posting.companyId': new Types.ObjectId(companyId) } },
    {
      $project: {
        _id: 0,
        location: '$posting.location',
        workArrangement: '$posting.workArrangement',
      },
    },
  ]);

  return buildDemandItems(
    rows.map((row) => getLocationDemandLabel(row.location, row.workArrangement)),
  );
}

/**
 * Returns which role categories candidates are engaging with.
 *
 * Demand is measured from Application documents (Saved and beyond) for this
 * company's postings in the selected period, then grouped by the posting's
 * existing jobField field.
 */
export async function getCategoryDemand(
  companyId: string,
  period: AnalyticsPeriod,
): Promise<CategoryDemandItem[]> {
  const startDate = getPeriodStartDate(period);

  const rows = await Application.aggregate<Pick<DemandAggregationRow, 'jobField'>>([
    { $match: { updatedAt: { $gte: startDate } } },
    {
      $lookup: {
        from: 'jobpostings',
        localField: 'jobPostingId',
        foreignField: '_id',
        as: 'posting',
      },
    },
    { $unwind: '$posting' },
    { $match: { 'posting.companyId': new Types.ObjectId(companyId) } },
    {
      $project: {
        _id: 0,
        jobField: '$posting.jobField',
      },
    },
  ]);

  return buildDemandItems(rows.map((row) => row.jobField ?? JobField.Other));
}

/** A single data point in the application trend series. */
export interface TrendPoint {
  /** ISO date string: `YYYY-MM-DD` for 30d/90d, `YYYY-MM` for 12m. */
  date: string;
  count: number;
}

/**
 * Returns a time-series of application activity for the trend chart.
 *
 * Groups Application documents by date and fills in zeros for days/months
 * with no activity so the frontend always receives a complete series.
 *
 * @param companyId - The company user's MongoDB ObjectId string.
 * @param period    - Time window to aggregate over.
 * @returns Ordered array of {@link TrendPoint} objects, oldest first.
 */
export async function getApplicationTrend(
  companyId: string,
  period: AnalyticsPeriod,
): Promise<TrendPoint[]> {
  const startDate = getPeriodStartDate(period);

  const postings = await JobPosting.find({ companyId }).select('_id').lean().exec();
  const postingIds = postings.map(p => p._id);

  const dataMap = new Map<string, number>();

  if (postingIds.length > 0) {
    const dateFormat = period === '12m' ? '%Y-%m' : '%Y-%m-%d';
    const raw = await Application.aggregate<{ _id: string; count: number }>([
      { $match: { jobPostingId: { $in: postingIds }, updatedAt: { $gte: startDate } } },
      { $group: { _id: { $dateToString: { format: dateFormat, date: '$updatedAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    for (const r of raw) dataMap.set(r._id, r.count);
  }

  const result: TrendPoint[] = [];
  const now = new Date();

  if (period === '12m') {
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      result.push({ date: key, count: dataMap.get(key) ?? 0 });
    }
  } else {
    const days = period === '30d' ? 30 : 90;
    for (let i = days - 1; i >= 0; i--) {
      const key = utcDayKey(new Date(Date.now() - i * 86400000));
      result.push({ date: key, count: dataMap.get(key) ?? 0 });
    }
  }

  return result;
}

/** Work arrangement breakdown for the candidate pool that interacted with a company's postings. */
export interface WorkModePreferenceData {
  onSite: number;
  remote: number;
  hybrid: number;
  onSiteRate: number;
  remoteRate: number;
  hybridRate: number;
}

/**
 * Aggregates the work arrangement preferences of candidates who interacted
 * with the company's postings, based on their cross-platform application behavior.
 *
 * Includes all stages (Saved and above) and the company's own postings.
 * Period filter applies to the cross-platform applications.
 *
 * @param companyId - The company user's MongoDB ObjectId string.
 * @param period    - Time window to filter cross-platform applications.
 * @returns {@link WorkModePreferenceData} with counts and rates per work mode.
 */
/**
 * Same logic as getWorkModePreference but scoped to a single posting.
 * Returns the work arrangement breakdown of candidates who interacted with that posting.
 */
export async function getWorkModePreferenceByPosting(
  postingId: string,
  period: AnalyticsPeriod,
): Promise<WorkModePreferenceData> {
  const startDate = getPeriodStartDate(period);

  const empty: WorkModePreferenceData = {
    onSite: 0, remote: 0, hybrid: 0,
    onSiteRate: 0, remoteRate: 0, hybridRate: 0,
  };

  const postingOid = new Types.ObjectId(postingId);

  const candidateIds = await Application.distinct('userId', { jobPostingId: postingOid });
  if (candidateIds.length === 0) return empty;

  const rows = await Application.aggregate<{ _id: string; count: number }>([
    { $match: { userId: { $in: candidateIds }, updatedAt: { $gte: startDate } } },
    {
      $lookup: {
        from: 'jobpostings',
        localField: 'jobPostingId',
        foreignField: '_id',
        as: 'posting',
      },
    },
    { $unwind: '$posting' },
    { $group: { _id: '$posting.workArrangement', count: { $sum: 1 } } },
  ]);

  const byMode: Record<string, number> = {};
  for (const r of rows) byMode[r._id] = r.count;

  const onSite = byMode[WorkArrangement.OnSite] ?? 0;
  const remote = byMode[WorkArrangement.Remote] ?? 0;
  const hybrid = byMode[WorkArrangement.Hybrid] ?? 0;
  const total = onSite + remote + hybrid;

  if (total === 0) return empty;

  const rate = (n: number) => Math.round((n / total) * 1000) / 10;

  return {
    onSite, remote, hybrid,
    onSiteRate: rate(onSite),
    remoteRate: rate(remote),
    hybridRate: rate(hybrid),
  };
}

export interface SalaryBenchmarkData {
  /** false when the posting has no salary or jobField/seniorityLevel not set. */
  hasBenchmark: boolean;
  /** Midpoint salary of this posting (salaryMin+Max/2, or whichever is set). */
  yourSalary: number | null;
  /** Median midpoint salary across comparable active postings on the platform. */
  marketMedian: number | null;
  /** How many postings were used to compute the median. */
  sampleSize: number;
  /** Positioning label derived from difference vs market median. */
  label: 'below' | 'competitive' | 'above' | 'unknown';
  /** % difference vs market median (positive = above). */
  differencePercent: number | null;
  salaryPeriod: string | null;
  currency: string | null;
}

async function getPostingSalaryBenchmark(postingId: string): Promise<SalaryBenchmarkData> {
  const unknown: SalaryBenchmarkData = {
    hasBenchmark: false, yourSalary: null, marketMedian: null,
    sampleSize: 0, label: 'unknown', differencePercent: null,
    salaryPeriod: null, currency: null,
  };

  const posting = await JobPosting.findById(postingId)
    .select('salaryMin salaryMax currency salaryPeriod jobField seniorityLevel')
    .lean()
    .exec();

  if (!posting || (!posting.salaryMin && !posting.salaryMax)) return unknown;
  if (!posting.jobField || !posting.seniorityLevel) return unknown;

  const yourSalary = posting.salaryMin && posting.salaryMax
    ? (posting.salaryMin + posting.salaryMax) / 2
    : (posting.salaryMin ?? posting.salaryMax ?? null);
  if (yourSalary === null) return unknown;

  // Find comparable active postings: same jobField + seniorityLevel + salaryPeriod
  const comparableFilter: Record<string, unknown> = {
    _id: { $ne: new Types.ObjectId(postingId) },
    status: 'Active',
    jobField: posting.jobField,
    seniorityLevel: posting.seniorityLevel,
    $or: [{ salaryMin: { $exists: true } }, { salaryMax: { $exists: true } }],
  };
  if (posting.salaryPeriod) {
    comparableFilter.salaryPeriod = posting.salaryPeriod;
  } else {
    comparableFilter.salaryPeriod = { $in: [null, undefined] };
  }

  const comparables = await JobPosting.find(comparableFilter)
    .select('salaryMin salaryMax')
    .lean()
    .exec();

  if (comparables.length < 3) return { ...unknown, hasBenchmark: false, yourSalary, sampleSize: comparables.length, salaryPeriod: posting.salaryPeriod ?? null, currency: posting.currency ?? null };

  const midpoints = comparables.map(p =>
    p.salaryMin && p.salaryMax
      ? (p.salaryMin + p.salaryMax) / 2
      : (p.salaryMin ?? p.salaryMax ?? 0),
  ).filter(v => v > 0);

  const marketMedian = calcMedian(midpoints);
  const differencePercent = marketMedian > 0
    ? Math.round(((yourSalary - marketMedian) / marketMedian) * 1000) / 10
    : null;

  const label: SalaryBenchmarkData['label'] =
    differencePercent === null ? 'unknown'
    : differencePercent < -10 ? 'below'
    : differencePercent > 20  ? 'above'
    : 'competitive';

  return {
    hasBenchmark: true,
    yourSalary,
    marketMedian,
    sampleSize: midpoints.length,
    label,
    differencePercent,
    salaryPeriod: posting.salaryPeriod ?? null,
    currency: posting.currency ?? null,
  };
}

/** All drill-down data for a single job posting. */
export interface PostingDrillDownData {
  funnel: CompanyFunnelData;
  /** Daily/monthly count of when applicants first saved this posting. */
  saveTrend: TrendPoint[];
  /** Daily/monthly count of actual application submissions to this posting. */
  applyTrend: TrendPoint[];
  workMode: WorkModePreferenceData;
  salaryBenchmark: SalaryBenchmarkData;
}

/**
 * Returns all per-posting drill-down analytics in a single round-trip.
 * Combines funnel, save/apply momentum, and work mode preference.
 */
export async function getPostingDrillDown(
  postingId: string,
  period: AnalyticsPeriod,
): Promise<PostingDrillDownData> {
  const startDate = getPeriodStartDate(period);
  const postingOid = new Types.ObjectId(postingId);
  const dateFormat = period === '12m' ? '%Y-%m' : '%Y-%m-%d';

  const [funnelRows, saveTrendRaw, applyTrendRaw, workMode, salaryBenchmark] = await Promise.all([
    // Funnel: same logic as getCompanyFunnel but for one posting
    Application.aggregate<{ saved: number; applied: number; interview: number; offer: number }>([
      { $match: { jobPostingId: postingOid, updatedAt: { $gte: startDate } } },
      {
        $group: {
          _id: null,
          saved: { $sum: { $cond: [{ $eq: ['$applicantStage', ApplicantStage.Saved] }, 1, 0] } },
          applied: {
            $sum: {
              $cond: [{ $in: ['$companyStage', [CompanyStage.New, CompanyStage.Reviewing]] }, 1, 0],
            },
          },
          interview: { $sum: { $cond: [{ $eq: ['$companyStage', CompanyStage.Interview] }, 1, 0] } },
          offer: { $sum: { $cond: [{ $eq: ['$companyStage', CompanyStage.Offer] }, 1, 0] } },
        },
      },
    ]),

    // Save momentum: when applicants saved this posting.
    // Application has no explicit createdAt field, so we extract the timestamp
    // embedded in the ObjectId via $toDate: '$_id' (second-level precision, works for all docs).
    Application.aggregate<{ _id: string; count: number }>([
      {
        $match: {
          jobPostingId: postingOid,
          $expr: { $gte: [{ $toDate: '$_id' }, startDate] },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: dateFormat, date: { $toDate: '$_id' } } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),

    // Apply momentum: when actual submissions arrived
    Application.aggregate<{ _id: string; count: number }>([
      {
        $match: {
          jobPostingId: postingOid,
          companyStage: { $ne: null },
          submittedAt: { $exists: true, $ne: null, $gte: startDate },
        },
      },
      { $group: { _id: { $dateToString: { format: dateFormat, date: '$submittedAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),

    // Work mode preference
    getWorkModePreferenceByPosting(postingId, period),

    // Salary benchmark vs platform median for same jobField + seniorityLevel
    getPostingSalaryBenchmark(postingId),
  ]);

  // Build funnel
  const fc = funnelRows[0];
  const saved = fc?.saved ?? 0;
  const applied = fc?.applied ?? 0;
  const interview = fc?.interview ?? 0;
  const offer = fc?.offer ?? 0;
  const totalApplied = applied + interview + offer;
  const totalTracked = saved + totalApplied;
  const funnel: CompanyFunnelData = {
    saved, applied, interview, offer,
    trackToApply: totalTracked > 0 ? Math.round((totalApplied / totalTracked) * 1000) / 10 : 0,
    applyToInterview: totalApplied > 0 ? Math.round(((interview + offer) / totalApplied) * 1000) / 10 : 0,
    interviewToOffer: (interview + offer) > 0 ? Math.round((offer / (interview + offer)) * 1000) / 10 : 0,
  };

  // Zero-fill both trend series with the same date slots
  const saveMap = new Map(saveTrendRaw.map(r => [r._id, r.count]));
  const applyMap = new Map(applyTrendRaw.map(r => [r._id, r.count]));

  const saveTrend: TrendPoint[] = [];
  const applyTrend: TrendPoint[] = [];
  const now = new Date();

  if (period === '12m') {
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      saveTrend.push({ date: key, count: saveMap.get(key) ?? 0 });
      applyTrend.push({ date: key, count: applyMap.get(key) ?? 0 });
    }
  } else {
    const days = period === '30d' ? 30 : 90;
    for (let i = days - 1; i >= 0; i--) {
      const key = utcDayKey(new Date(Date.now() - i * 86400000));
      saveTrend.push({ date: key, count: saveMap.get(key) ?? 0 });
      applyTrend.push({ date: key, count: applyMap.get(key) ?? 0 });
    }
  }

  return { funnel, saveTrend, applyTrend, workMode, salaryBenchmark };
}

export async function getWorkModePreference(
  companyId: string,
  period: AnalyticsPeriod,
): Promise<WorkModePreferenceData> {
  const startDate = getPeriodStartDate(period);

  const empty: WorkModePreferenceData = {
    onSite: 0, remote: 0, hybrid: 0,
    onSiteRate: 0, remoteRate: 0, hybridRate: 0,
  };

  //  Our posting IDs
  const ourPostings = await JobPosting.find({ companyId }).select('_id').lean().exec();
  const ourPostingIds = ourPostings.map(p => p._id);
  if (ourPostingIds.length === 0) return empty;

  // Unique userIds who interacted with any of our postings (all stages)
  const candidateIds = await Application.distinct('userId', {
    jobPostingId: { $in: ourPostingIds },
  });
  if (candidateIds.length === 0) return empty;

  // Aggregate workArrangement across all those users' applications in the period
  const rows = await Application.aggregate<{ _id: string; count: number }>([
    { $match: { userId: { $in: candidateIds }, updatedAt: { $gte: startDate } } },
    {
      $lookup: {
        from: 'jobpostings',
        localField: 'jobPostingId',
        foreignField: '_id',
        as: 'posting',
      },
    },
    { $unwind: '$posting' },
    { $group: { _id: '$posting.workArrangement', count: { $sum: 1 } } },
  ]);

  const byMode: Record<string, number> = {};
  for (const r of rows) byMode[r._id] = r.count;

  const onSite = byMode[WorkArrangement.OnSite] ?? 0;
  const remote = byMode[WorkArrangement.Remote] ?? 0;
  const hybrid = byMode[WorkArrangement.Hybrid] ?? 0;
  const total = onSite + remote + hybrid;

  if (total === 0) return empty;

  const rate = (n: number) => Math.round((n / total) * 1000) / 10;

  return {
    onSite, remote, hybrid,
    onSiteRate: rate(onSite),
    remoteRate: rate(remote),
    hybridRate: rate(hybrid),
  };
}
