/**
 * @fileoverview Scheduled news refresh job for all registered companies.
 */

import mongoose, { Types } from 'mongoose';
import { CompanyProfile } from '../models/index.js';
import type { ICompanyProfile } from '../models/companyProfile.model.js';
import { AppError } from '../types/errors.js';
import { fetchNewsForCompany } from '../services/news/newsFetcher.service.js';
import {
  deleteOldNewsItems,
  findNewsArticles,
  NEWS_RETENTION_MS,
  persistNewsItems,
} from '../services/news/newsItem.service.js';
import {
  refreshCompanyNewsSummary,
  getCompanyNewsSummary,
} from '../services/news/newsSummary.service.js';
import type { CompanySearchProfile } from '../utils/news.util.js';

/**
 * Fetches, persists, and summarizes news for a single company.
 *
 * @param companyId - CompanyProfile ObjectId.
 * @param profile   - Profile fields used to build the provider search query.
 */
export async function refreshNewsForCompany(
  companyId: Types.ObjectId,
  profile: CompanySearchProfile,
): Promise<void> {
  const articles = await fetchNewsForCompany(profile);
  const newCount = await persistNewsItems(companyId, articles);
  await deleteOldNewsItems(companyId, new Date(Date.now() - NEWS_RETENTION_MS));

  const current = await findNewsArticles(companyId);
  if (current.length > 0) {
    const existing = await getCompanyNewsSummary(companyId);
    if (newCount > 0 || !existing.summary) {
      const regenerated = await refreshCompanyNewsSummary(
        companyId,
        profile.companyName,
        current,
      );
      if (regenerated) {
        console.log('[newsRefreshJob] news refreshed and summary updated', {
          companyName: profile.companyName,
          newCount,
        });
      }
    }
  }
}

/**
 * Runs the full news refresh cycle across every registered CompanyProfile.
 */
export async function runNewsRefreshJob(): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    console.warn('[newsRefreshJob] news refresh job skipped: database not connected', {
      readyState: mongoose.connection.readyState,
    });
    return;
  }

  console.log('[newsRefreshJob] news refresh job started');

  let companies: Pick<
    ICompanyProfile,
    '_id' | 'companyName' | 'industry' | 'headquarterLocation' | 'websiteURL'
  >[];

  try {
    companies = await CompanyProfile.find(
      {},
      { _id: 1, companyName: 1, industry: 1, headquarterLocation: 1, websiteURL: 1 },
    )
      .lean()
      .exec();
  } catch (err) {
    console.error('[newsRefreshJob] news refresh job aborted: failed to fetch company list', err);
    return;
  }

  let companiesProcessed = 0;
  for (const company of companies) {
    const profile: CompanySearchProfile = {
      companyName: company.companyName,
      ...(company.industry && { industry: company.industry }),
      ...(company.headquarterLocation && { headquarterLocation: company.headquarterLocation }),
      ...(company.websiteURL && { websiteURL: company.websiteURL }),
    };
    try {
      await refreshNewsForCompany(company._id as Types.ObjectId, profile);
    } catch (err) {
      if (err instanceof AppError && err.code === 'RATE_LIMITED') {
        console.warn(
          '[newsRefreshJob] Groq daily token quota reached; stopping refresh until quota resets',
          { companiesProcessed, companiesSkipped: companies.length - companiesProcessed },
        );
        return;
      }
      console.error('[newsRefreshJob] news refresh failed for company', {
        companyName: company.companyName,
        err,
      });
    }
    companiesProcessed += 1;
    // Wait between companies to stay within Groq TPM limits (8 000 tokens/min).
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  console.log('[newsRefreshJob] news refresh job completed', { count: companies.length });
}
