/**
 * @fileoverview Shared confirmation dialog for application deletion.
 */

import { useState } from 'react';
import { ModalDialog } from '@/components/ModalDialog.tsx';
import { cn, FOCUS_RING_CLS } from '@/lib/utils.ts';

interface ConfirmDeleteDialogProps {
  /** Whether the dialog is currently visible. */
  isOpen: boolean;
  /** Called when the user confirms the deletion (after optionally setting localStorage). */
  onConfirm: () => void;
  /** Called when the user cancels or clicks the backdrop. */
  onCancel: () => void;
  /** localStorage key used to persist the "Don't show again" preference. */
  localStorageKey: string;
  /** Optional heading for contexts that remove an application through a posting preview. */
  title?: string;
  /** Optional body copy for contexts where notes and documents should not be mentioned. */
  description?: string;
}

/** Confirmation dialog for application deletion with a "Don't show again" checkbox. */
export function ConfirmDeleteDialog({
  isOpen,
  onConfirm,
  onCancel,
  localStorageKey,
  title = 'Remove application?',
  description = 'This will permanently remove the application and all associated notes and documents.',
}: ConfirmDeleteDialogProps) {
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
    <ModalDialog open={isOpen} onClose={handleCancel} titleId="confirm-delete-title" title={title}>
      <p className="text-muted-foreground mb-5 text-sm leading-relaxed">{description}</p>

      <label className="mb-6 flex cursor-pointer items-center gap-2.5">
        <input
          type="checkbox"
          checked={dontShowAgain}
          onChange={e => setDontShowAgain(e.target.checked)}
          className="border-border h-4 w-4 rounded accent-red-600"
        />
        <span className="text-muted-foreground text-sm">Don't show this confirmation again</span>
      </label>

      <div className="flex gap-2">
        <button
          onClick={handleCancel}
          className={cn(
            'border-border text-foreground hover:bg-muted flex-1 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors',
            FOCUS_RING_CLS,
          )}
        >
          Cancel
        </button>
        <button
          onClick={handleConfirm}
          className="flex-1 rounded-full bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500/40 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          Remove
        </button>
      </div>
    </ModalDialog>
  );
}
