/**
 * @fileoverview Count-up animation hook for landing KPI figures.
 */

import { useEffect, useState } from 'react';
import { animate } from 'framer-motion';
import { EASING_STANDARD } from '@/components/landing/types';

/**
 * Animates an integer from 0 to `target` whenever `target` changes and `active`
 * is true.
 *
 * @param target - Final integer value.
 * @param active - Whether the count animation may run.
 * @param disabled - Whether reduced motion forces the final value.
 * @returns The current displayed integer.
 */
export function useCountUp(target: number, active: boolean, disabled: boolean): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (disabled || !active) return;
    const controls = animate(value, target, {
      duration: 1.1,
      ease: EASING_STANDARD,
      onUpdate: v => setValue(Math.round(v)),
    });
    return () => controls.stop();
    // `value` intentionally omitted: animation should start from the current
    // displayed number, not restart whenever it ticks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, active, disabled]);
  return disabled ? target : value;
}
