/**
 * @fileoverview Barrel re-export for all Mongoose models and their TypeScript interfaces.
 *
 * Provides a single import point for every model so that service files write
 * `import { JobPosting, IJobPosting } from '../models/index.js'` rather than
 * referencing individual file paths, preventing path fragmentation as the
 * model surface grows. {@link Subscription} and its discriminators are
 * exported in dependency order.
 */

export * from './user.model.js';
export * from './applicantProfile.model.js';
export * from './companyProfile.model.js';
export * from './jobPosting.model.js';
export * from './application.model.js';
export * from './jobComparison.model.js';
export * from './appointment.model.js';
export * from './applicationDocument.model.js';
export * from './stageTransitionLog.model.js';
export * from './postingViewEvent.model.js';
// Subscription base must be exported before its discriminators.
export * from './subscription.model.js';
export * from './applicantSubscription.model.js';
export * from './companySubscription.model.js';
export * from './promotedPosting.model.js';
export * from './paymentLedger.model.js';
export * from './newsItem.model.js';
export * from './uploadedImage.model.js';
export * from './passwordResetToken.model.js';
