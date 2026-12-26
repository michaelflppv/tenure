/**
 * @fileoverview Stage-specific role column used in the role selection dialog.
 *
 * This component filters roles by application stage and renders the selectable
 * cards for that stage, including a count of selected roles.
 */

import { type ApplicationStage } from '@/models/application';
import type { ComparisonRole } from '@/models/comparisonRole';

import { RoleSelectionCard } from '@/components/job-comparison/RoleSelectionCard';

interface RoleSelectionColumnProps {
  label: string;
  roles: ComparisonRole[];
  selectedRoleIds: Set<string>;
  stage: ApplicationStage;
  onToggleRole: (roleId: string) => void;
}

export function RoleSelectionColumn({
  label,
  roles,
  selectedRoleIds,
  stage,
  onToggleRole,
}: RoleSelectionColumnProps) {
  const stageRoles = roles.filter(role => role.stage === stage);
  const selectedCount = stageRoles.filter(role => selectedRoleIds.has(role.id)).length;

  return (
    <div className="flex min-w-0 flex-col gap-0">
      <div className="flex items-center justify-between px-1 py-2">
        <h3 className="font-display text-xs font-semibold tracking-widest text-[#616161] uppercase">
          {label}
        </h3>
        {selectedCount > 0 && (
          <span className="font-display bg-sand rounded-full px-2 py-0.5 text-xs font-medium text-[#616161] tabular-nums">
            {selectedCount}
          </span>
        )}
      </div>

      <div className="bg-sand flex min-h-30 flex-1 flex-col gap-2 rounded-lg p-2">
        {stageRoles.map(role => (
          <RoleSelectionCard
            key={role.id}
            isSelected={selectedRoleIds.has(role.id)}
            role={role}
            onToggle={onToggleRole}
          />
        ))}

        {stageRoles.length === 0 && (
          <div className="flex flex-1 items-center justify-center py-8 text-xs text-[#616161]">
            No roles
          </div>
        )}
      </div>
    </div>
  );
}
