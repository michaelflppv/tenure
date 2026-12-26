/**
 * @fileoverview Shared Framer Motion easings and entrance variants used across the app.
 */

import { type Variants } from 'framer-motion';

/** Standard deceleration curve used across landing, kanban, and detail-panel motion. */
export const EASING_STANDARD: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Gentle ease-in-out used in hero typography and auth form animations. */
export const EASING_SMOOTH: [number, number, number, number] = [0.4, 0, 0.2, 1];

/** Fade-and-rise entrance for individual elements as they enter the viewport. */
export const FADE_UP_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASING_STANDARD } },
};

/** Container that staggers the entrance of its FADE_UP_VARIANTS children. */
export const STAGGER_CONTAINER_VARIANTS: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};
