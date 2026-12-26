/**
 * @fileoverview Express application factory.
 *
 * Constructs and exports the fully configured Express application without
 * binding to a network port. Separating application configuration from server
 * startup allows integration tests to import this module and drive it via
 * Supertest without requiring a live database connection or port allocation.
 * New route groups must be mounted here, above {@link errorHandler}.
 */

import express from 'express';
import helmet from 'helmet';
import { authRouter } from './routes/auth.route.js';
import applicationsRouter from './routes/applications.route.js';
import { healthRouter } from './routes/health.route.js';
import searchRouter from './routes/search.route.js';
import { jobPostingRouter } from './routes/jobPosting.route.js';
import { jobComparisonRouter } from './routes/jobComparison.route.js';
import { companyRouter } from './routes/company.routes.js';
import postingsRouter from './routes/jobListings.route.js';
import { applicantRouter } from './routes/applicantProfile.route.js';
import { uploadRouter } from './routes/upload.route.js';
import { checkoutRouter } from './routes/checkout.route.js';
import { paymentRouter } from './routes/payment.route.js';
import { locationRouter } from './routes/location.route.js';
import { webhookController } from './controllers/checkout.controller.js';
import { errorHandler } from './middlewares.js';
import { AppError } from './types/errors.js';
import { config } from './config.js';

export const app = express();

app.use(
  helmet({
    // Vite's dev client needs inline scripts and its own websocket.
    contentSecurityPolicy: !config.isDev && {
      directives: {
        'img-src': ["'self'", 'data:', 'blob:', 'https:'],
        'frame-src': ["'self'", 'https://maps.google.com', 'https://www.google.com'],
        // Plain-HTTP runs (docker compose) would otherwise have every asset upgraded to HTTPS.
        'upgrade-insecure-requests': config.appUrl.startsWith('https:') ? [] : null,
      },
    },
  }),
);

app.post(
  '/api/v1/checkout/webhook',
  express.raw({ type: 'application/json' }),
  webhookController,
);

app.use(express.json());

app.use('/api/v1/health', healthRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/applications', applicationsRouter);
app.use('/api/v1/job-comparison', jobComparisonRouter);
app.use('/api/v1/search', searchRouter);
app.use('/api/v1/job-posting', jobPostingRouter);
app.use('/api/v1/companies', companyRouter);
app.use('/api/v1/applicants', applicantRouter);
app.use('/api/v1/upload', uploadRouter);
app.use('/api/v1/postings', postingsRouter);
app.use('/api/v1/checkout', checkoutRouter);
app.use('/api/v1/payments', paymentRouter);
app.use('/api/v1/locations', locationRouter);

app.use('/api', (_req, _res, next) => {
  next(new AppError('NOT_FOUND', 'Endpoint not found', 404));
});

app.use(errorHandler);
