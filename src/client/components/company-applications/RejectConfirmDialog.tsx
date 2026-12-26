/**
 * @fileoverview Confirmation dialog for rejecting an incoming job application.
 */

import { ModalDialog } from '@/components/ModalDialog';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { GHOST_BTN_CLS } from '@/components/company/types';
import { Spinner } from '@/components/ui/spinner';

interface RejectConfirmDialogProps {
  isOpen: boolean;
  applicantName: string;
  isPending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmation dialog for application rejection. */
export function RejectConfirmDialog({
  isOpen,
  applicantName,
  isPending,
  onConfirm,
  onCancel,
}: RejectConfirmDialogProps) {
  return (
    <ModalDialog
      open={isOpen}
      onClose={onCancel}
      titleId="reject-confirm-title"
      title="Reject Application?"
    >
      <p className="text-smoke mb-5 text-sm leading-relaxed">
        Are you sure you want to reject {applicantName}? This cannot be undone.
      </p>

      <div className="flex gap-2">
        <button
          onClick={onCancel}
          disabled={isPending}
          className={cn(GHOST_BTN_CLS, 'flex-1 rounded-full')}
        >
          Cancel
        </button>
        <button
          onClick={() => onConfirm()}
          disabled={isPending}
          className={cn(
            'font-display flex flex-1 items-center justify-center gap-2 rounded-full bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60',
            FOCUS_RING_CLS,
          )}
        >
          {isPending ? (
            <Spinner size={16} className="border-white/40 border-t-white" />
          ) : (
            'Confirm Rejection'
          )}
        </button>
      </div>
    </ModalDialog>
  );
}
