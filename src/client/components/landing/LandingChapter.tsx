/**
 * @fileoverview Wraps a landing section with a passive left-edge chapter marker.
 */

import type { ReactNode } from 'react';

/** Props for {@link LandingChapter}. */
interface LandingChapterProps {
  /** Passive marker text rendered vertically on the left edge (wide layouts). */
  readonly label: string;
  /** Optional anchor id forwarded to the wrapper (e.g. "features", "pricing"). */
  readonly id?: string;
  /** The section content framed by this chapter. */
  readonly children: ReactNode;
}

/**
 * Wraps a landing section with a passive, non-interactive left-edge chapter
 * marker. The marker is `sticky` at the vertical centre of the viewport so
 * it travels the left edge while its chapter is in view.
 *
 * @param props - Chapter label, optional anchor id, and section content.
 * @returns The framed chapter element.
 */
export function LandingChapter({ label, id, children }: LandingChapterProps) {
  return (
    <div id={id} className="relative">
      {/* Passive left-edge chapter marker — wide layouts only, non-interactive. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-3 z-10 hidden lg:block xl:left-5"
      >
        <span
          className="font-display text-smoke sticky top-1/2 block text-xs tracking-[0.28em] uppercase"
          style={{
            writingMode: 'vertical-rl',
            transform: 'translateY(-50%) rotate(180deg)',
          }}
        >
          {label}
        </span>
      </div>
      {children}
    </div>
  );
}
