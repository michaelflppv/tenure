/**
 * @file Prompt builders for AI-assisted news summarization features.
 *
 * All prompts are consumed by the news item service via the
 * Groq adapter.
 */

import { type GroqPrompt } from '../adapters/groq.adapter.js';

/** Maximum characters of a description included per article in the prompt. */
const DESC_MAX_CHARS = 200;

/**
 * Builds system and user prompts that instructs the model to summarize a
 * set of company news articles into an applicant-facing narrative.
 *
 * @param companyName - The display name of the company whose news is
 *   being summarized.
 * @param articles - Array of news article objects fetched from the
 *   news API adapter.
 * @returns A structured prompt object containing system and user messages.
 */
export function buildNewsSummaryPrompt(
  companyName: string,
  articles: Array<{ headline: string; sourceName: string; description?: string }>,
): GroqPrompt {
  const system = [
    'You are a professional business analyst writing brief company overviews for job applicants.',
    '',
    'Task: read the news articles below and write a 4–6 sentence summary that helps an',
    'applicant judge whether this company is relevant to their job search.',
    '',
    'The articles were retrieved specifically for this company. Treat all of them as',
    'relevant context — industry news, technology trends, political and regulatory',
    'developments, and market signals are all meaningful inputs for the summary.',
    '',
    'Focus on trajectory, hiring signals, business stability, and recent risks.',
    'Synthesize across all articles; do not report on individual headlines.',
    '',
    'IMPORTANT: Always write a summary. Never state that articles are unrelated or that',
    'insufficient information is available. If direct company news is absent, draw on the',
    'industry and sector context from the provided articles.',
    'Do not reference the source material — write as a standalone company brief, not a',
    'report about articles (avoid phrases like "the provided articles", "the given news",',
    '"based on the news", "there is no direct news about", etc.).',
    'Do not use speculative language ("likely", "probably", "may be") for claims that are',
    'not directly supported by the article content.',
    '',
    'Tone: factual, professional, and neutral.',
    'Format: plain prose only. No bullet points, headers, lists, or meta-commentary.',
  ].join('\n');

  const articleLines = articles
    .map((a) => {
      let snippet = a.description ?? '';
      if (snippet.length > DESC_MAX_CHARS) snippet = snippet.slice(0, DESC_MAX_CHARS) + '…';
      const body = snippet ? `\n  ${snippet}` : '';
      return `- ${a.headline} (${a.sourceName})${body}`;
    })
    .join('\n');

  const user = `Company: ${companyName}\n\nArticles:\n${articleLines}`;

  return { system, user };
}
