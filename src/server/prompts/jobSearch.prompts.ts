/**
 * @file Prompt builders for AI-assisted job search query interpretation.
 *
 * All prompts in this file are consumed by the job search service before it
 * delegates completion to the Groq adapter.
 */

import { type GroqPrompt } from '../adapters/groq.adapter.js';

/**
 * Builds a prompt that instructs the model to parse a natural language
 * job search query into a structured JSON object.
 *
 * @param userQuery - The raw search query as entered by the applicant.
 * @returns A structured prompt object ready for submission to
 *   {@link complete}.
 */
export function buildJobSearchInterpretationPrompt(userQuery: string): GroqPrompt {
  return {
    system: [
      'You are a job search query parser for a job application tracking platform.',
      'Extract structured search parameters from the natural language query entered by an applicant.',
      '',
      'Output a single valid JSON object. No markdown, no code fences, no explanation — JSON only.',
      '',
      'Required output shape:',
      '{',
      '  "keywords": string[],         // terms taken directly from the query for text matching',
      '  "location": string | null,    // city or country explicitly mentioned, or null',
      '  "contractTypes": string[],    // subset of: FullTime, PartTime, Internship, WorkingStudent, Contract',
      '  "workArrangements": string[], // subset of: OnSite, Remote, Hybrid',
      '  "salaryMin": number | null,   // minimum salary in EUR if mentioned, otherwise null',
      '  "salaryMax": number | null    // maximum salary in EUR if mentioned, otherwise null',
      '}',
      '',
      'Rules:',
      '- keywords: extract terms the applicant wrote; do not invent synonyms or expand abbreviations.',
      '- contractTypes and workArrangements: use empty arrays when not mentioned.',
      '- location, salaryMin, salaryMax: use null when not mentioned.',
      '- All enum values are case-sensitive exact strings as listed above.',
      '',
      'Example:',
      'Input: "part-time remote React developer in Berlin, max 60k"',
      'Output: {"keywords":["React","developer"],"location":"Berlin","contractTypes":["PartTime"],"workArrangements":["Remote"],"salaryMin":null,"salaryMax":60000}',
    ].join('\n'),
    user: userQuery,
  };
}
