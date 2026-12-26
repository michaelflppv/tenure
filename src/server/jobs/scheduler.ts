/**
 * @fileoverview Application scheduler.
 *
 * Uses node-cron for standard cron-expression scheduling. All jobs are
 * registered here after the MongoDB connection is established so that
 * database operations inside jobs are always safe to run.
 *
 * Registered jobs:
 *  - News refresh   — once per day at 03:00 UTC (plus once on startup)
 *  - Daily digest   — every day at 10:00 AM UTC
 *  - Weekly digest  — every Saturday at 10:00 AM UTC
 */

import cron from 'node-cron';
import { runNewsRefreshJob } from './newsRefresh.job.js';
import { runNewsDigestJob } from './newsDigest.job.js';
import { DigestInterval } from '../types/enums.js';

/**
 * Starts all scheduled background jobs. Must be called after the MongoDB
 * connection is established so jobs can safely perform database operations.
 */
export function startScheduler(): void {
  console.log('[scheduler] scheduler started');

  // Run news refresh immediately on startup, then trigger a full digest once
  // articles are available.
  runNewsRefreshJob()
    .then(() =>
      Promise.all([
        runNewsDigestJob(DigestInterval.Daily),
        runNewsDigestJob(DigestInterval.Weekly),
      ]).catch((err: unknown) => {
        console.error('[scheduler] startup digest failed', err);
      }),
    )
    .catch((err: unknown) => {
      console.error('[scheduler] initial news refresh failed', err);
    });

  // Refresh news for all companies once per day at 03:00 UTC.
  cron.schedule('0 3 * * *', () => {
    runNewsRefreshJob().catch((err: unknown) => {
      console.error('[scheduler] scheduled news refresh failed', err);
    });
  });

  // Send digest to daily-interval subscribers every day at 10:00 AM UTC.
  cron.schedule('0 10 * * *', () => {
    runNewsDigestJob(DigestInterval.Daily).catch((err: unknown) => {
      console.error('[scheduler] daily digest job failed', err);
    });
  });

  // Send digest to weekly-interval subscribers every Saturday at 10:00 AM UTC.
  cron.schedule('0 10 * * 6', () => {
    runNewsDigestJob(DigestInterval.Weekly).catch((err: unknown) => {
      console.error('[scheduler] weekly digest job failed', err);
    });
  });
}
