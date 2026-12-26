/**
 * @fileoverview Framer Motion skeleton placeholder for loading states.
 */

import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

/**
 * Flat loading placeholder that pulses opacity via Framer Motion. Renders a
 * static sand surface when reduced motion is requested.
 */
export function Skeleton({ className }: SkeletonProps) {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.div
      aria-hidden="true"
      className={cn('rounded-lg bg-sand', className)}
      animate={reduced ? undefined : { opacity: [0.55, 1, 0.55] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}
