/**
 * @fileoverview Selectable role card used inside the role selection dialog.
 *
 * This component displays a role overview and lets the applicant add or remove.
 */

import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import type { ComparisonRole } from '@/models/comparisonRole';

interface RoleSelectionCardProps {
  isSelected: boolean;
  role: ComparisonRole;
  onToggle: (roleId: string) => void;
}

export function RoleSelectionCard({ isSelected, role, onToggle }: RoleSelectionCardProps) {
  return (
    <article
      className={cn(
        'flex flex-col gap-1 rounded-lg border p-3 transition-colors',
        isSelected ? 'border-[#18181b] bg-[#18181b]/5' : 'bg-card border-border',
      )}
    >
      <p className="font-display text-sm leading-tight font-semibold text-[#121212]">
        {role.title}
      </p>
      <p className="text-xs text-[#616161]">{role.companyName}</p>

      <button
        type="button"
        onClick={() => onToggle(role.id)}
        className={cn(
          'mt-2 w-full rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
          FOCUS_RING_CLS,
          isSelected
            ? 'bg-[#18181b] text-white hover:bg-[#18181b]/90'
            : 'border-border border text-[#616161] hover:border-[#18181b] hover:text-[#121212]',
        )}
      >
        {isSelected ? 'Selected' : 'Add'}
      </button>
    </article>
  );
}
