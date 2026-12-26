/**
 * @fileoverview Shared class tokens for company-side forms, cards, modals, and buttons.
 */

import { cn, FOCUS_RING_CLS } from '@/lib/utils';

/** Uppercase Hedvig Sans field/section label, matching the company-profile treatment. */
export const FIELD_LABEL_CLS = 'font-display text-xs tracking-widest text-smoke uppercase';

/** Rounded, hairline-bordered paper text input with the charcoal focus ring. */
export const INPUT_CLS = cn(
  'border-border bg-paper text-ink placeholder:text-smoke w-full rounded-lg border px-3 py-2 text-sm',
  FOCUS_RING_CLS,
);

/** Primary charcoal pill action button. */
export const PRIMARY_BTN_CLS = cn(
  'bg-charcoal hover:bg-charcoal/90 inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-60',
  FOCUS_RING_CLS,
);

/** Bordered secondary pill button. */
export const SECONDARY_BTN_CLS = cn(
  'border-border text-ink hover:bg-sand inline-flex items-center justify-center rounded-full border px-3 py-2 text-sm font-medium transition-colors disabled:opacity-60',
  FOCUS_RING_CLS,
);

/** Quiet text pill button (e.g. Cancel). */
export const GHOST_BTN_CLS = cn(
  'text-smoke hover:bg-sand hover:text-ink inline-flex items-center justify-center rounded-full px-3 py-2 text-sm transition-colors disabled:opacity-60',
  FOCUS_RING_CLS,
);

/** Standalone content block surface shared by company section cards. */
export const CONTENT_CARD_CLS = 'bg-card rounded-lg border border-border p-6';

/** Card heading treatment. */
export const CARD_HEADING_CLS = 'font-display text-base font-semibold text-ink';
