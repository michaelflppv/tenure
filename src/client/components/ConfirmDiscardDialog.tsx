/**
 * @fileoverview Shared confirmation dialog guarding against discarding unsaved form changes.
 */

import { useState } from 'react';
import { ModalDialog } from '@/components/ModalDialog.tsx';
import { PRIMARY_BTN_CLS } from '@/components/company/types.ts';
import { cn, FOCUS_RING_CLS } from '@/lib/utils.ts';

interface ConfirmDiscardDialogProps {
  /** Whether the dialog is currently visible. */
  isOpen: boolean;
  /** Called when the user confirms discarding (destructive — leaves the form). */
  onConfirm: () => void;
  /** Called when the user keeps editing / dismisses (safe — backdrop, X, Escape, or Keep editing). */
  onCancel: () => void;
  /** localStorage key persisting the "Don't show again" preference. */
  localStorageKey: string;
  /** Optional heading. */
  title?: string;
  /** Optional body copy. */
  description?: string;
}

/** Confirmation dialog for discarding unsaved changes, with the safe action emphasized over the destructive one. */
export function ConfirmDiscardDialog({
  isOpen,
  onConfirm,
  onCancel,
  localStorageKey,
  title = 'Discard changes?',
  description = 'You have unsaved changes. If you leave now, they will be lost.',
}: ConfirmDiscardDialogProps) {
  const [dontShowAgain, setDontShowAgain] = useState(false);

  function handleConfirm() {
    if (dontShowAgain) {
      localStorage.setItem(localStorageKey, 'true');
    }
    setDontShowAgain(false);
    onConfirm();
  }

  function handleCancel() {
    setDontShowAgain(false);
    onCancel();
  }

  return (
    <ModalDialog open={isOpen} onClose={handleCancel} titleId="confirm-discard-title" title={title}>
      <p className="text-muted-foreground mb-5 text-sm leading-relaxed">{description}</p>

      <label className="mb-6 flex cursor-pointer items-center gap-2.5">
        <input
          type="checkbox"
          checked={dontShowAgain}
          onChange={e => setDontShowAgain(e.target.checked)}
          className="border-border accent-charcoal h-4 w-4 rounded"
        />
        <span className="text-muted-foreground text-sm">Don't show this again</span>
      </label>

      <div className="flex gap-2">
        <button
          onClick={handleConfirm}
          className={cn(
            'flex-1 rounded-full border border-red-600 px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50',
            FOCUS_RING_CLS,
          )}
        >
          Discard changes
        </button>
        <button onClick={handleCancel} autoFocus className={cn(PRIMARY_BTN_CLS, 'flex-1 py-2.5')}>
          Keep editing
        </button>
      </div>
    </ModalDialog>
  );
}
