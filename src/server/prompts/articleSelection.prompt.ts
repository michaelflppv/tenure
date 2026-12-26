/**
 * @file Prompt builder for LLM-driven news article relevance scoring.
 *
 * Consumed by the news digest job to select the most relevant articles
 * from a company's recent news pool before sending the email digest.
 */

import { type GroqPrompt } from '../adapters/groq.adapter.js';

/** One article entry passed to the scoring prompt. */
export interface ArticleForScoring {
  /** String representation of the MongoDB ObjectId for this article. */
  id: string;
  headline: string;
  description?: string;
}

/**
 * Builds a structured prompt that instructs the model to score each article
 * from 1 (irrelevant) to 10 (highly relevant) for an applicant tracking
 * the given company.
 *
 * @param companyName - Display name of the company whose news is being scored.
 * @param articles    - Array of candidate articles (max 15 recommended).
 * @returns Structured system/user prompt for the Groq adapter.
 */
export function buildArticleSelectionPrompt(
  companyName: string,
  articles: ArticleForScoring[],
): GroqPrompt {
  const system = [
    'You are a news relevance scorer for a job tracking application.',
    '',
    'Task: given a company name and a list of news articles, score each article',
    'from 1 (completely irrelevant to someone job-hunting at this company) to',
    '10 (highly relevant — covers hiring, financial health, leadership, products,',
    'layoffs, expansion, or other signals that matter to a job applicant).',
    '',
    'Return ONLY a JSON array. Each element must have exactly two keys:',
    '  "id"    — the article id string as provided',
    '  "score" — integer from 1 to 10',
    '',
    'No prose, no markdown fences, no extra keys. Example:',
    '[{"id":"abc123","score":8},{"id":"def456","score":3}]',
  ].join('\n');

  const cappedArticles = articles.slice(0, 15);
  const articleLines = cappedArticles
    .map((a) => {
      const snippet = a.description ? `\n  ${a.description.slice(0, 150)}` : '';
      return `[${a.id}] ${a.headline}${snippet}`;
    })
    .join('\n\n');

  const user = `Company: ${companyName}\n\nArticles:\n${articleLines}`;

  return { system, user };
}
