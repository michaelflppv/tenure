/**
 * @fileoverview Empty state panel component for the role comparison page.
 *
 * This component is shown when applicant has not selected any roles for comparison yet.
 */

import { cn, FOCUS_RING_CLS } from '@/lib/utils';

interface EmptyComparisonPanelProps {
  onAddRole: () => void;
}

export function EmptyComparisonPanel({ onAddRole }: EmptyComparisonPanelProps) {
  return (
    <section className="bg-card border-border flex min-h-[55vh] items-center justify-center rounded-lg border border-dashed px-6 py-12">
      <div className="flex max-w-md flex-col items-center text-center">
        <p className="font-display mb-2 text-xs tracking-widest text-[#616161] uppercase">
          [ Compare ]
        </p>
        <h2 className="font-display text-base font-semibold text-[#121212]">
          No roles selected for comparison
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#616161]">
          Your comparison table is currently blank. Choose roles from your application board to set
          them side by side.
        </p>

        <button
          type="button"
          onClick={onAddRole}
          className={cn(
            'mt-6 rounded-full bg-[#18181b] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#18181b]/90',
            FOCUS_RING_CLS,
          )}
        >
          Add your first role
        </button>
      </div>
    </section>
  );
}
