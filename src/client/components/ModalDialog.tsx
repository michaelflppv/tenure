/**
 * @fileoverview Shared backdrop + card modal shell.
 */

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn, FOCUS_RING_CLS } from '@/lib/utils.ts';

interface ModalDialogProps {
  /** Whether the dialog is currently visible. */
  open: boolean;
  /** Invoked when the backdrop, close button, or the Escape key dismisses the dialog. */
  onClose: () => void;
  /** Id of the element that labels the dialog, wired to `aria-labelledby`. */
  titleId: string;
  /** Dialog title, rendered in a header row beside the close button so long titles wrap instead of overlapping it. */
  title: React.ReactNode;
  /** Dialog body content, rendered below the title row (paragraph text, CTAs, etc.). */
  children: React.ReactNode;
}

export function ModalDialog({ open, onClose, titleId, title, children }: ModalDialogProps) {
  // Escape dismisses the dialog, so every consumer inherits keyboard dismissal
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="auth-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="bg-ink/40 fixed inset-0 z-110"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            key="auth-dialog"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="bg-card border-border fixed top-1/2 left-1/2 z-110 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-lg border p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <h2 id={titleId} className="text-foreground min-w-0 text-lg font-semibold">
                {title}
              </h2>
              <button
                onClick={onClose}
                className={cn(
                  'text-muted-foreground hover:bg-muted hover:text-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors',
                  FOCUS_RING_CLS,
                )}
                aria-label="Close"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
