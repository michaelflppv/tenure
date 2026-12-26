/** @fileoverview Segmented tab bar shared by both detail panels. */

import { motion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';

/** A single tab in the detail panel's editorial tab bar. */
export interface DetailTab {
  id: string;
  label: string;
}

/**
 * Segmented tab bar shared by both detail panels. The active tab is
 * marked with an animated Nordic underline (spring, reduced-motion aware).
 */
export function DetailTabBar({
  tabs,
  active,
  onChange,
  layoutId,
  reduceMotion,
}: {
  tabs: DetailTab[];
  active: string;
  onChange: (id: string) => void;
  layoutId: string;
  reduceMotion: boolean | null;
}) {
  return (
    <div
      role="tablist"
      aria-label="Detail sections"
      className="border-border flex items-center gap-7 border-b px-6"
    >
      {tabs.map(tab => {
        const selected = tab.id === active;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={cn(
              'font-display relative -mb-px flex items-center py-3.5 text-xs font-semibold tracking-widest uppercase transition-colors',
              FOCUS_RING_CLS,
              selected ? 'text-[#121212]' : 'text-[#616161] hover:text-[#121212]',
            )}
          >
            {tab.label}
            {selected && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-x-0 -bottom-px h-0.5 bg-[#18181b]"
                transition={
                  reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 35 }
                }
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
