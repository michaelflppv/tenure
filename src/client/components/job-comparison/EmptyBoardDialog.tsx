/**
 * @fileoverview Dialog shown when kanban board is empty.
 *
 * This component informs applicants that role comparison is not available
 * until at least one role has been added to the board.
 */

import { useEffect } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';

interface EmptyBoardDialogProps {
  onClose: () => void;
}

export function EmptyBoardDialog({ onClose }: EmptyBoardDialogProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      <div className="fixed inset-0 z-110 bg-black/40" onClick={onClose} aria-hidden="true" />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className="bg-card border-border fixed top-1/2 left-1/2 z-110 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border"
        role="dialog"
        aria-modal="true"
        aria-labelledby="empty-board-title"
      >
        <div className="border-border flex items-center justify-between border-b px-6 py-4">
          <h2 id="empty-board-title" className="font-display text-lg font-semibold text-[#121212]">
            Application board is empty
          </h2>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              'hover:bg-sand rounded-full px-2.5 py-1 text-sm font-medium text-[#616161] transition-colors hover:text-[#121212]',
              FOCUS_RING_CLS,
            )}
          >
            Close
          </button>
        </div>

        <div className="px-6 py-5">
          <p className="text-sm leading-relaxed text-[#616161]">
            Your board does not have any roles yet. Go to the board first and add roles before using
            comparison.
          </p>
        </div>

        <div className="border-border flex justify-end gap-2 border-t px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className={cn(
              'border-border hover:bg-sand rounded-full border px-4 py-2 text-sm font-medium text-[#616161] transition-colors hover:text-[#121212]',
              FOCUS_RING_CLS,
            )}
          >
            Maybe later
          </button>
          <Link
            to="/applicant"
            onClick={onClose}
            className={cn(
              'rounded-full bg-[#18181b] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#18181b]/90',
              FOCUS_RING_CLS,
            )}
          >
            Go to board
          </Link>
        </div>
      </motion.div>
    </>
  );
}
