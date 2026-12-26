/**
 * @fileoverview Shared constants for the Tenure landing feature
 */

import { EASING_STANDARD, EASING_SMOOTH } from '@/lib/motion';

export { EASING_STANDARD, EASING_SMOOTH };

/** Runtime-iterable audience enum. Use Object.values(Audience) to get all tabs. */
export const Audience = {
  Applicant: 'applicant',
  Company: 'company',
} as const;

/** Union of valid audience values derived from the Audience object. */
export type Audience = (typeof Audience)[keyof typeof Audience];

/** Runtime-iterable auth tab enum. Use Object.values(AuthTab) to render tab buttons. */
export const AuthTab = {
  Login: 'login',
  Register: 'register',
} as const;

/** Union of valid auth tab values derived from the AuthTab object. */
export type AuthTab = (typeof AuthTab)[keyof typeof AuthTab];

/**
 * Base className for bracketed section-label paragraphs. Append a margin
 * utility (mb-8, mb-12, mb-16) at each call site.
 */
export const SECTION_LABEL_CLS = 'font-display text-xs tracking-widest text-[#121212] uppercase';

/**
 * A single pricing tier displayed in the PricingSection card grid.
 * Defined here so PricingSection and any future pricing component share one definition.
 */
export type Tier = {
  readonly id: string;
  readonly name: string;
  readonly price: string;
  readonly period: string;
  readonly cta: string;
  readonly features: readonly string[];
  readonly featured: boolean;
  /** Optional promotional pill shown in the top-right corner of the card. */
  readonly badge?: string;
};

/**
 * A single feature story rendered in the FeatureSection gallery.
 * Defined here so FeatureSection, FeatureCaption, and FeatureVisual share one definition.
 */
export interface FeatureStory {
  id: string;
  number: string;
  title: string;
  description: string;
  cta: string;
  /** Optional value-prop bullets shown under the description (selling-point bands). */
  highlights?: string[];
  /** Optional static path to a downloadable documentation file. */
  docHref?: string;
}
