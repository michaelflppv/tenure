/**
 * @fileoverview Business logic for the public job postings listing endpoint.
 */

import { JobPosting, CompanyProfile, PromotedPosting } from '../models/index.js';
import { ContractType, JobPostingStatus, WorkArrangement } from '../types/enums.js';
import type { LocationValue } from '../types/location.js';

/** Filter options accepted by {@link listPostings}. */
export interface ListPostingsFilters {
  query?: string;
  location?: string;
  contractType?: ContractType;
  workArrangement?: WorkArrangement;
  salaryMin?: number;
  salaryMax?: number;
}

/** Shape returned for each posting in the listing response. */
export interface PostingListItem {
  id: string;
  title: string;
  companyId: string;
  companyName: string;
  location?: LocationValue;
  contractType?: ContractType;
  workArrangement?: WorkArrangement;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  isPromoted: boolean;
}

/**
 * Returns Active job postings matching the supplied filter criteria, with company
 * name and promotion status.
 *
 * @param filters - Optional filter and search parameters from the query string.
 * @returns Array of {@link PostingListItem} objects, promoted postings first.
 */
export async function listPostings(filters: ListPostingsFilters): Promise<PostingListItem[]> {
  const mongoFilter: Record<string, unknown> = { status: JobPostingStatus.Active };

  if (filters.query) {
    mongoFilter.title = { $regex: filters.query, $options: 'i' };
  }
  if (filters.location) {
    mongoFilter.$or = [
      { location: { $regex: filters.location, $options: 'i' } },
      { 'location.city': { $regex: filters.location, $options: 'i' } },
      { 'location.country': { $regex: filters.location, $options: 'i' } },
    ];
  }
  if (filters.contractType) {
    mongoFilter.contractType = filters.contractType;
  }
  if (filters.workArrangement) {
    mongoFilter.workArrangement = filters.workArrangement;
  }
  if (filters.salaryMin != null) {
    mongoFilter.salaryMin = { $gte: filters.salaryMin };
  }
  if (filters.salaryMax != null) {
    mongoFilter.salaryMax = { $lte: filters.salaryMax };
  }

  const postings = await JobPosting.find(mongoFilter).lean().exec();

  if (postings.length === 0) return [];

  // Bulk-load company profiles
  const companyIdByString = new Map(postings.map((p) => [p.companyId.toString(), p.companyId]));
  const profiles = await CompanyProfile.find({ userId: { $in: [...companyIdByString.values()] } })
    .select('userId companyName')
    .lean()
    .exec();
  const companyNameMap = new Map<string, string>(
    profiles.map((cp) => [cp.userId.toString(), cp.companyName]),
  );

  // Bulk-load currently active promotions
  const postingIds = postings.map((p) => p._id);
  const now = new Date();
  const activePromotions = await PromotedPosting.find({
    jobPostingId: { $in: postingIds },
    startDate: { $lte: now },
    endDate: { $gt: now },
  })
    .select('jobPostingId')
    .lean()
    .exec();
  const promotedSet = new Set<string>(activePromotions.map((pp) => pp.jobPostingId.toString()));

  // Build each item with conditional property assignment to exclude undefined values
  const items: PostingListItem[] = postings.map((p) => {
    const id = p._id.toString();
    const companyId = p.companyId.toString();
    const item: PostingListItem = {
      id,
      title: p.title,
      companyId,
      companyName: companyNameMap.get(companyId) ?? 'Unknown Company',
      isPromoted: promotedSet.has(id),
    };
    if (p.location) item.location = p.location;
    if (p.contractType) item.contractType = p.contractType;
    if (p.workArrangement) item.workArrangement = p.workArrangement;
    if (p.salaryMin != null) item.salaryMin = p.salaryMin;
    if (p.salaryMax != null) item.salaryMax = p.salaryMax;
    if (p.currency) item.currency = p.currency;
    return item;
  });

  // Promoted postings are surfaced first
  items.sort((a, b) => Number(b.isPromoted) - Number(a.isPromoted));

  return items;
}
