/**
 * @fileoverview Droppable trash zone rendered at the bottom of the Kanban board columns.
 */

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useDroppable } from '@dnd-kit/core';
import { cn } from '@/lib/utils.ts';

interface TrashDropZoneProps {
  /** True while any application card is being actively dragged (not posting cards). */
  isDragging: boolean;
}

const zoneVariants = {
  hidden: { opacity: 0, scale: 0.84, y: 10 },
  visible: { opacity: 1, scale: 1, y: 0 },
};

/** Drop zone in the board's bottom strip; animates in when a card is dragged. */
export function TrashDropZone({ isDragging }: TrashDropZoneProps) {
  const { setNodeRef, isOver } = useDroppable({ id: 'trash' });
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      ref={setNodeRef}
      aria-label="Drop here to remove application"
      variants={zoneVariants}
      animate={isDragging ? 'visible' : 'hidden'}
      transition={
        isDragging
          ? prefersReducedMotion
            ? { duration: 0 }
            : { type: 'spring', stiffness: 340, damping: 26 }
          : prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.14, ease: [0.4, 0.0, 1, 1] }
      }
      style={{ pointerEvents: isDragging ? 'auto' : 'none' }}
      className={cn(
        'flex w-full items-center justify-center gap-2.5 rounded-full border px-5 py-2.5',
        'transition-colors duration-150',
        isOver
          ? 'border-red-300 bg-red-50 text-red-700'
          : 'border-border text-smoke border-dashed bg-white',
      )}
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={isOver ? 'release' : 'drop'}
          initial={{ opacity: 0, x: isOver ? -4 : 4 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: isOver ? 4 : -4 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.12 }}
          className="font-display text-xs font-medium tracking-widest whitespace-nowrap uppercase"
        >
          {isOver ? 'Release to remove' : 'Drop to remove'}
        </motion.span>
      </AnimatePresence>
    </motion.div>
  );
}
