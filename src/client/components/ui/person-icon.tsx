/**
 * @fileoverview Universal "no profile picture"
 * placeholder for applicant and company avatars across the app.
 */

import { cn } from '@/lib/utils';

interface PersonIconProps {
  className?: string;
}

/**
 * Outlined head-and-shoulders glyph. Inherits `currentColor`; size it via
 * `className` (defaults to half of its container).
 */
export function PersonIcon({ className }: PersonIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn('size-1/2', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5 19a7 7 0 0 1 14 0" />
    </svg>
  );
}
