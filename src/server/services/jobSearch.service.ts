/**
 * @fileoverview Business logic for AI-assisted job search query interpretation.
 *
 * Converts free-form applicant search text into structured
 * {@link JobSearchParams}.
 */

import { complete } from '../adapters/groq.adapter.js';
import { buildJobSearchInterpretationPrompt } from '../prompts/index.js';
import { AppError } from '../types/errors.js';
import { type JobSearchParams } from '../types/jobSearch.types.js';

/**
 * Parses a natural language job search query into structured filter parameters.
 *
 * @param userQuery - Raw search query as entered by an applicant.
 * @returns Structured search parameters extracted from the query.
 * @throws {AppError} `PARSE_ERROR` if the model response is invalid JSON or
 * does not include the required `keywords` array.
 */
export async function interpretJobSearchQuery(userQuery: string): Promise<JobSearchParams> {
  const prompt = buildJobSearchInterpretationPrompt(userQuery);
  // Job search stays available for searches.
  const completion = await complete(prompt, { bypassDailyBudget: true });

  let parsed: Partial<JobSearchParams>;
  try {
    parsed = JSON.parse(completion.content) as Partial<JobSearchParams>;
  } catch {
    throw new AppError(
      'PARSE_ERROR',
      'Job search query interpretation returned unparseable response: invalid JSON',
      502,
    );
  }

  if (!Array.isArray(parsed.keywords)) {
    throw new AppError(
      'PARSE_ERROR',
      'Job search query interpretation returned unparseable response: missing keywords array',
      502,
    );
  }

  return {
    keywords: parsed.keywords,
    location: parsed.location ?? null,
    contractTypes: Array.isArray(parsed.contractTypes) ? parsed.contractTypes : [],
    workArrangements: Array.isArray(parsed.workArrangements) ? parsed.workArrangements : [],
    salaryMin: parsed.salaryMin ?? null,
    salaryMax: parsed.salaryMax ?? null,
  };
}
