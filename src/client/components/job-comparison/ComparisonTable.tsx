/**
 * @fileoverview Comparison table component for the job comparison page.
 *
 * This component renders selected job applications side by side.
 */

import type { ReactNode } from 'react';

import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import type { ComparisonRole } from '@/models/comparisonRole';
import { formatLocation } from '@/utils/formatLocation';

import { STAGE_BADGE_CLASS } from '@/components/job-comparison/constants';
import {
  formatContractType,
  formatSalary,
  formatWorkArrangement,
} from '@/components/job-comparison/utils';

interface ComparisonTableProps {
  roles: ComparisonRole[];
  onAddRole: () => void;
  onRemoveRole: (roleId: string) => void;
}

interface ComparisonRow {
  label: string;
  render: (role: ComparisonRole) => ReactNode;
}

/** Define the table rows for comparing different roles. */
const rows: ComparisonRow[] = [
  {
    label: 'Role',
    render: role => (
      <div className="min-h-32 pr-16">
        <h2 className="font-display leading-6 font-semibold text-[#121212]">{role.title}</h2>
        <p className="mt-2 text-sm text-[#616161]">{role.companyName}</p>
        <span
          className={cn(
            'font-display mt-4 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium tracking-wide uppercase',
            STAGE_BADGE_CLASS[role.stage],
          )}
        >
          {role.stage}
        </span>
      </div>
    ),
  },
  {
    label: 'Salary',
    render: role => (
      <FieldValue>{formatSalary(role.salaryMin, role.salaryMax, role.currency)}</FieldValue>
    ),
  },
  {
    label: 'Location',
    render: role => <FieldValue>{formatLocation(role.location) || null}</FieldValue>,
  },
  {
    label: 'Work Arrangement',
    render: role => <FieldValue>{formatWorkArrangement(role.workArrangement)}</FieldValue>,
  },
  {
    label: 'Benefits',
    render: role => (
      <FieldValue>{role.benefits.length > 0 ? role.benefits.join(', ') : null}</FieldValue>
    ),
  },
  {
    label: 'Contract Type',
    render: role => <FieldValue>{formatContractType(role.contractType)}</FieldValue>,
  },
];

const CELL_BORDER = 'border border-border';

export function ComparisonTable({ roles, onAddRole, onRemoveRole }: ComparisonTableProps) {
  return (
    <div className="min-h-full pb-12">
      <div className="overflow-x-auto">
        <table className="bg-card table-auto border-collapse">
          <colgroup>
            <col className="w-52" />
          </colgroup>

          <tbody>
            {rows.map(row => (
              <tr key={row.label}>
                <th
                  className={cn(
                    'font-display bg-sand px-5 py-5 text-left text-xs font-semibold tracking-widest text-[#616161] uppercase',
                    CELL_BORDER,
                  )}
                >
                  {row.label}
                </th>

                {roles.map(role => (
                  <td
                    key={`${role.id}-${row.label}`}
                    className={cn('relative max-w-150 min-w-64 px-5 py-5 align-top', CELL_BORDER)}
                  >
                    {row.label === 'Role' && (
                      <button
                        type="button"
                        onClick={() => onRemoveRole(role.id)}
                        className={cn(
                          'absolute top-4 right-4 z-10 rounded-full px-2.5 py-1 text-xs font-medium text-[#616161] transition-colors hover:bg-red-50 hover:text-red-700',
                          FOCUS_RING_CLS,
                        )}
                      >
                        Remove
                      </button>
                    )}
                    {row.render(role)}
                  </td>
                ))}

                {/* Extra Column for "Add Role" */}
                <td className={cn('bg-sand/50 w-40 px-4 py-5 align-top', CELL_BORDER)}>
                  {row.label === 'Role' && (
                    <button
                      type="button"
                      onClick={onAddRole}
                      className={cn(
                        'bg-card border-border hover:bg-sand flex min-h-32 w-32 flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 text-sm font-medium text-[#616161] transition-colors hover:border-[#18181b] hover:text-[#121212]',
                        FOCUS_RING_CLS,
                      )}
                      aria-label="Add another role to comparison"
                    >
                      <span className="font-display text-2xl leading-none" aria-hidden="true">
                        +
                      </span>
                      Add role
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * Displays a fixed text value format inside the comparison table.
 * If the value is null, the component shows "Not disclosed".
 */
function FieldValue({ children }: { children: string | null }) {
  if (children === null) return <p className="text-sm font-medium text-[#616161]">Not disclosed</p>;
  return <p className="text-sm text-[#121212]">{children}</p>;
}
