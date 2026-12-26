/**
 * @fileoverview Environment-backed configuration. Every secret comes from the environment.
 */

/** Placeholder that lets provider SDKs construct; calls then fail with the provider's auth error. */
const NOT_CONFIGURED = 'not-configured';

/** Reads a variable the app cannot run safely without. */
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable ${name} (see .env.example)`);
  return value;
}

const port = parseInt(process.env['PORT'] || '3000', 10);

export const config = {
  /** True when running from TypeScript source (`npm run dev`) rather than the compiled build. */
  isDev: import.meta.filename.endsWith('.ts'),
  /** HTTP port the server binds to. Defaults to `3000`. */
  port,
  /** Public origin of the app, used for image URLs, email links and Stripe redirects. */
  appUrl: process.env['APP_URL'] || `http://localhost:${port}`,
  /** Full MongoDB connection string. Required. */
  mongoUri: required('MONGO_URI'),
  /** HMAC secret used to sign 15-minute access tokens. Required. */
  jwtSecret: required('JWT_SECRET'),
  /** HMAC secret used to sign 7-day refresh tokens. Must differ from `jwtSecret`. Required. */
  jwtRefreshSecret: required('JWT_REFRESH_SECRET'),
  /** API key for Groq inference API (https://console.groq.com). Optional; AI features fail without it. */
  groqApiKey: process.env['GROQ_API_KEY'] || NOT_CONFIGURED,
  /** Ceiling on Groq tokens consumed per UTC day by background work (news refresh, digest). */
  groqDailyTokenBudget: parseInt(process.env['GROQ_DAILY_TOKEN_BUDGET'] ?? '90000', 10),
  /** API key for NewsData.io (https://newsdata.io). Optional */
  newsdataApiKey: process.env['NEWSDATA_API_KEY'] ?? '',
  /** Base URL for Google News RSS feed. No API key required. */
  googleNewsRssBase: process.env['GOOGLE_NEWS_RSS_BASE'] ?? 'https://news.google.com/rss',
  /** API key for Geoapify location autocomplete. Optional; endpoint returns no suggestions if absent. */
  geoapifyApiKey: process.env['GEOAPIFY_API_KEY'] ?? '',

  // ── Email digest ─────────────────────────────────────────────────────────────
  /** API key for the Resend email service (https://resend.com). Optional; emails fail without it. */
  resendApiKey: process.env['RESEND_API_KEY'] || NOT_CONFIGURED,
  /**
   * Sender address used in digest emails.
   */
  digestFromEmail: process.env['DIGEST_FROM_EMAIL'] ?? 'noreply@example.com',

  // ── Stripe ───────────────────────────────────────────────────────────────────
  stripeSecretKey: process.env['STRIPE_SECRET_KEY'] || NOT_CONFIGURED,
  /** Webhooks are rejected while this is empty. */
  stripeWebhookSecret: process.env['STRIPE_WEBHOOK_SECRET'] ?? '',
  /**
   * Controls how order fulfillment is triggered after a successful payment.
   *
   * - `SUCCESS_URL` (default / local dev): the frontend redirects back with a
   *   `session_id` query param; the backend fetches and verifies the session
   *   via the Stripe API.
   * - `WEBHOOK`: fulfillment is driven by the `checkout.session.completed`
   *   Stripe webhook event. Requires `STRIPE_WEBHOOK_SECRET` to be set and the
   *   webhook endpoint to be reachable by Stripe (use Stripe CLI for local dev).
   */
  paymentVerificationStrategy: (
    process.env['PAYMENT_VERIFICATION_STRATEGY'] ?? 'SUCCESS_URL'
  ) as 'WEBHOOK' | 'SUCCESS_URL',
  stripePriceCompanyPremium: process.env['STRIPE_PRICE_COMPANY_PREMIUM'] ?? '',
  stripePriceApplicantPremium: process.env['STRIPE_PRICE_APPLICANT_PREMIUM'] ?? '',
  stripePricePromo14d: process.env['STRIPE_PRICE_PROMO_14D'] ?? '',
  stripePricePromo31d: process.env['STRIPE_PRICE_PROMO_31D'] ?? '',
  stripePricePromo60d: process.env['STRIPE_PRICE_PROMO_60D'] ?? '',

  // ── Free-tier limits ─────────────────────────────────────────────────────────
  /** Max company news articles returned to a non-Premium Applicant. Defaults to 10. */
  freeTierNewsLimit: parseInt(process.env['FREE_TIER_NEWS_LIMIT'] ?? '10', 10),
  /** Max applications a non-Premium Applicant may select in a single job comparison. Defaults to 3. */
  freeTierComparisonSelectionLimit: parseInt(
    process.env['FREE_TIER_COMPARISON_SELECTION_LIMIT'] ?? '3',
    10,
  ),
};
