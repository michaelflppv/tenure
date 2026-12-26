/**
 * @fileoverview Framer Motion rotating spinner for async/in-flight states (Midday flat).
 */

import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface SpinnerProps {
  className?: string;
  /** Pixel diameter of the spinner. */
  size?: number;
}

/**
 * Circular loading indicator driven by Framer Motion rotation. Holds a static
 * ring under reduced motion so no infinite spin plays.
 */
export function Spinner({ className, size = 16 }: SpinnerProps) {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.span
      role="status"
      aria-label="Loading"
      className={cn('inline-block rounded-full border-2 border-border border-t-[#18181b]', className)}
      style={{ width: size, height: size }}
      animate={reduced ? undefined : { rotate: 360 }}
      transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
    />
  );
}
