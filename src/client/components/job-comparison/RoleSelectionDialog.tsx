/**
 * @fileoverview Dialog for selecting roles to show in the comparison table.
 *
 * This component groups kanban roles by stage, tracks draft selection state,
 * and confirms the selected role IDs when the applicant clicks Done.
 */

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

import { BOARD_COLUMNS } from '@/components/kanban/types';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';

import type { ComparisonRole } from '@/models/comparisonRole';
import { RoleSelectionColumn } from '@/components/job-comparison/RoleSelectionColumn';

interface RoleSelectionDialogProps {
  roles: ComparisonRole[];
  selectedRoleIds: string[];
  onClose: () => void;
  onDone: (selectedRoleIds: string[]) => void;
}

export function RoleSelectionDialog({
  roles,
  selectedRoleIds,
  onClose,
  onDone,
}: RoleSelectionDialogProps) {
  // Store the role IDs selected inside the dialog before the user clicks Done.
  const [draftSelectedIds, setDraftSelectedIds] = useState<string[]>(selectedRoleIds);

  // Memoized set built from the draft selection (recalculated only when draftSelectedIds changes).
  const selectedSet = useMemo(() => new Set(draftSelectedIds), [draftSelectedIds]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Toggle the selected state of one role.
  const toggleRole = (roleId: string) => {
    setDraftSelectedIds(current =>
      current.includes(roleId) ? current.filter(id => id !== roleId) : [...current, roleId],
    );
  };

  return (
    <>
      <div className="fixed inset-0 z-110 bg-black/40" onClick={onClose} aria-hidden="true" />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className="bg-card border-border fixed top-1/2 left-1/2 z-110 flex max-h-[90vh] w-[calc(100vw-2rem)] max-w-6xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-lg border"
        role="dialog"
        aria-modal="true"
        aria-labelledby="role-selection-title"
      >
        <header className="border-border flex items-start justify-between gap-4 border-b px-6 py-5">
          <div>
            <h2
              id="role-selection-title"
              className="font-display text-lg font-semibold text-[#121212]"
            >
              Add roles to comparison
            </h2>
            <p className="mt-1 text-sm text-[#616161]">
              Select roles from your application board to set them side by side.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={cn(
              'hover:bg-sand shrink-0 rounded-full px-2.5 py-1 text-sm font-medium text-[#616161] transition-colors hover:text-[#121212]',
              FOCUS_RING_CLS,
            )}
            aria-label="Close role selection"
          >
            Close
          </button>
        </header>

        <div className="overflow-y-auto px-6 py-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BOARD_COLUMNS.map(column => (
              <RoleSelectionColumn
                key={column.stage}
                label={column.label}
                roles={roles}
                selectedRoleIds={selectedSet}
                stage={column.stage}
                onToggleRole={toggleRole}
              />
            ))}
          </div>
        </div>

        <footer className="border-border flex justify-end border-t px-6 py-4">
          <button
            type="button"
            onClick={() => onDone(draftSelectedIds)}
            className={cn(
              'rounded-full bg-[#18181b] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#18181b]/90',
              FOCUS_RING_CLS,
            )}
          >
            Done
          </button>
        </footer>
      </motion.div>
    </>
  );
}
