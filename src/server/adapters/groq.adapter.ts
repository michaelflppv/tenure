/**
 * @fileoverview Adapter for submitting chat completion requests to Groq.
 *
 * Isolates Groq SDK configuration, response objects, timeout handling, and
 * provider-specific error classes from application services. The adapter
 * submits a prepared prompt as one chat completion request and maps the first
 * provider choice into a {@link GroqCompletionResult}.
 */

import Groq from 'groq-sdk';
import { config } from '../config.js';
import { AppError } from '../types/errors.js';
import { utcDayKey } from '../utils/date.utils.js';
import { extractErrorMessage } from '../utils/error.utils.js';

/** Groq model identifier selected for backend completion requests. */
const GROQ_MODEL = 'llama-3.3-70b-versatile';

/** Maximum duration allowed for one Groq completion request. */
const REQUEST_TIMEOUT_MS = 60_000;

/** Maximum number of retry attempts for transient errors (excluding the first attempt). */
const MAX_RETRIES = 4;

/** Base wait time (ms) used as the ceiling floor for exponential backoff. */
const BASE_RETRY_WAIT_MS = 1_000;

/** Hard upper bound on computed retry wait time (ms). */
const MAX_RETRY_WAIT_MS = 60_000;

/** Structured prompt consumed by {@link complete}. */
export interface GroqPrompt {
  // Instruction context passed as the system role message.
  system: string;
  // Task-specific content passed as the user role message.
  user: string;
}

/**
 * Normalized completion result returned by the Groq adapter.
 */
export interface GroqCompletionResult {
  content: string;
}

/** Optional per-call behavior overrides for {@link complete}. */
export interface GroqCompleteOptions {
  /**
   * When true, the call is exempt from the local daily token budget: it is
   * neither gated nor counted. Used by user-facing requests (e.g. AI job
   * search) so the headroom between the budget and the provider's per-day limit
   * stays reserved for them, while background jobs remain capped at the budget.
   */
  bypassDailyBudget?: boolean;
}

/** Shared Groq client; adapter manages its own retry loop. */
const groqClient = new Groq({
  apiKey: config.groqApiKey,
  timeout: REQUEST_TIMEOUT_MS,
  maxRetries: 0,
});

/**
 * Returns true for error types that are safe to retry.
 */
function isRetryable(err: unknown): boolean {
  if (err instanceof Groq.APIConnectionError) return true;
  if (err instanceof Groq.APIError) {
    return err.status === 429 || (err.status >= 500 && err.status <= 599);
  }
  return false;
}

/**
 * Extracts the Retry-After delay in milliseconds from a 429 error header.
 *
 * Returns undefined if the header is absent or not parseable.
 */
function parseRetryAfterMs(err: InstanceType<typeof Groq.RateLimitError>): number | undefined {
  const raw = err.headers?.get?.('retry-after');
  if (!raw) return undefined;
  const seconds = parseFloat(raw);
  return isNaN(seconds) ? undefined : Math.ceil(seconds * 1_000);
}

/**
 * In-memory tally of Groq tokens consumed during the current UTC day, shared
 * across every caller in this process (news refresh, digest, job search).
 */
const dailyUsage = { day: '', tokensUsed: 0 };

/**
 * Resets the in-memory tally when the UTC day has rolled over, so the budget
 * tracks Groq's midnight-UTC reset.
 *
 * @param now - Current timestamp.
 */
function rollDailyUsage(now: Date): void {
  const day = utcDayKey(now);
  if (dailyUsage.day !== day) {
    dailyUsage.day = day;
    dailyUsage.tokensUsed = 0;
  }
}

/**
 * Throws before sending a request once the day's recorded usage has reached
 * {@link config.groqDailyTokenBudget}, so the provider's per-day limit is never
 * reached within this process. The budget keeps enough headroom below the
 * provider limit to absorb the in-flight request that crosses the threshold.
 *
 * @throws {AppError} `RATE_LIMITED` (429) when the daily budget is used up.
 */
function reserveDailyTokens(): void {
  rollDailyUsage(new Date());
  if (dailyUsage.tokensUsed >= config.groqDailyTokenBudget) {
    throw new AppError(
      'RATE_LIMITED',
      `Groq daily token budget reached (${dailyUsage.tokensUsed}/${config.groqDailyTokenBudget} used)`,
      429,
    );
  }
}

/**
 * Adds consumed tokens to the day's in-memory tally.
 *
 * @param tokens - Actual tokens consumed by a completed request.
 */
function recordDailyTokens(tokens: number): void {
  rollDailyUsage(new Date());
  dailyUsage.tokensUsed += tokens;
}

/**
 * Computes the milliseconds to wait before the next retry attempt.
 *
 * @param attempt       - Zero-based retry index (0 = first retry after initial failure).
 * @param retryAfterMs  - Provider-requested minimum wait from Retry-After header.
 */
function computeWaitMs(attempt: number, retryAfterMs?: number): number {
  if (retryAfterMs !== undefined) {
    return Math.min(retryAfterMs, MAX_RETRY_WAIT_MS);
  }
  const ceiling = Math.min(MAX_RETRY_WAIT_MS, BASE_RETRY_WAIT_MS * Math.pow(2, attempt));
  return Math.floor(Math.random() * ceiling);
}

/**
 * Submits a prepared prompt to Groq and maps the response into the internal
 * completion result interface.
 *
 * @param prompt  - Structured system/user prompt prepared by a service.
 * @param options - Optional per-call behavior overrides; see {@link GroqCompleteOptions}.
 * @returns Normalized completion content from the first provider choice.
 * @throws {AppError} `RATE_LIMITED` (429) when the request would exceed the
 * configured daily token budget; `EXTERNAL_API_ERROR` (502) for non-retryable
 * API errors, exhausted retries, empty responses, or unexpected failures.
 */
export async function complete(
  prompt: GroqPrompt,
  options?: GroqCompleteOptions,
): Promise<GroqCompletionResult> {
  // Refuse the call before it is sent once the day's recorded usage has reached
  // the budget, so the provider's per-day rate limit is never reached. Calls
  // flagged to bypass the budget (user-facing requests) skip this gate.
  if (!options?.bypassDailyBudget) {
    reserveDailyTokens();
  }

  let lastErr: unknown;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    let response: Awaited<ReturnType<typeof groqClient.chat.completions.create>> | undefined;

    try {
      response = await groqClient.chat.completions.create(
        {
          model: GROQ_MODEL,
          messages: [
            { role: 'system', content: prompt.system },
            { role: 'user', content: prompt.user },
          ],
        },
        { timeout: REQUEST_TIMEOUT_MS },
      );
    } catch (err: unknown) {
      lastErr = err;

      const retryAfterMs = err instanceof Groq.RateLimitError ? parseRetryAfterMs(err) : undefined;

      // A daily token-quota exhaustion (TPD) — or any Retry-After longer than a
      // background job should block for — will not recover within this cycle.
      // Surface it as a distinct RATE_LIMITED error so the caller can stop the
      // batch early instead of issuing further calls guaranteed to fail.
      if (err instanceof Groq.RateLimitError) {
        const isDailyQuota = /per day|\bTPD\b/i.test(err.message);
        const waitTooLong = retryAfterMs !== undefined && retryAfterMs > MAX_RETRY_WAIT_MS;
        if (isDailyQuota || waitTooLong) {
          throw new AppError('RATE_LIMITED', `Groq rate limit exhausted: ${err.message}`, 429);
        }
      }

      if (!isRetryable(err) || attempt === MAX_RETRIES) {
        break;
      }

      const waitMs = computeWaitMs(attempt, retryAfterMs);
      await new Promise<void>((resolve) => setTimeout(resolve, waitMs));
      continue;
    }

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new AppError('EXTERNAL_API_ERROR', 'Groq API returned an empty response', 502);
    }

    // Record the tokens actually charged, unless this call is budget-exempt.
    if (!options?.bypassDailyBudget) {
      recordDailyTokens(response.usage?.total_tokens ?? 0);
    }

    return { content };
  }

  if (lastErr instanceof Groq.APIError) {
    throw new AppError(
      'EXTERNAL_API_ERROR',
      `Groq API error (${lastErr.status}): ${lastErr.message}`,
      502,
    );
  }
  const message = extractErrorMessage(lastErr);
  throw new AppError('EXTERNAL_API_ERROR', `Groq completion request failed: ${message}`, 502);
}
