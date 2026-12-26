/**
 * @fileoverview Unified scroll-driven parallax hook for the Tenure public
 * landing page.
 */

import type { RefObject } from 'react';
import { useReducedMotion, useScroll, useTransform } from 'framer-motion';
import type { MotionValue, UseScrollOptions } from 'framer-motion';

/**
 * Returns a scroll-driven {@link MotionValue}<number> that maps the target
 * element's viewport dwell to a vertical pixel translation.
 *
 * @param ref    - Ref attached to the element whose scroll progress is tracked.
 * @param range  - [from, to] pixel offsets: value at scroll 0 % and 100 %.
 * @param offset - Framer Motion scroll offset pair that controls when progress
 *                 starts and ends. Defaults to full viewport dwell
 *                 (['start end', 'end start']).
 * @returns A {@link MotionValue}<number> suitable for `style={{ y: value }}`.
 */
export function useParallax(
  ref: RefObject<HTMLElement | null>,
  range: [number, number],
  offset: UseScrollOptions['offset'] = ['start end', 'end start'],
): MotionValue<number> {
  const reduced = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : range);
}
