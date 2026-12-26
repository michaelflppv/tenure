/** @fileoverview Full-screen slide-in shell shared by both detail panels. */

import { type ReactNode } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { EASING_STANDARD } from '@/components/kanban/types';

/**
 * Full-screen slide-in shell shared by both detail panels: a fixed panel that
 * enters from the right with a sticky "Back to Board" header. Children render
 * below the header.
 */
export function DetailPanelShell({
  isOpen,
  ariaLabel,
  onBack,
  children,
}: {
  isOpen: boolean;
  ariaLabel: string;
  onBack: () => void;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="detail-panel"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.5, ease: EASING_STANDARD }}
          className="bg-background fixed inset-0 z-100 flex flex-col overflow-hidden"
          aria-label={ariaLabel}
        >
          <div className="bg-background border-border flex shrink-0 items-center border-b px-6 py-3">
            <button
              onClick={onBack}
              className={cn(
                'hover:bg-sand text-smoke hover:text-ink rounded-full px-2 py-1.5 text-sm transition-colors',
                FOCUS_RING_CLS,
              )}
              aria-label="Back to board"
            >
              Back to Board
            </button>
          </div>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
