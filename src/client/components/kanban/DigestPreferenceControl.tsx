/**
 * @fileoverview Digest settings control rendered in the application detail panel's
 * Company Intelligence tab.
 */

import { cn, FOCUS_RING_CLS } from '@/lib/utils.ts';
import { Skeleton } from '@/components/ui/skeleton';
import type { DigestFrequency } from '@/models/digestPreference';
import {
  useDigestSettings,
  useUpdateDigestSettingsMutation,
} from '@/components/kanban/hooks/useDigestPreference';

/** Frequency options rendered as an inline segmented control. */
const FREQUENCY_OPTIONS: readonly DigestFrequency[] = ['daily', 'weekly'];

/**
 * Card with the company-news digest toggle and frequency selector. Designed to be
 * visually distinct (Nordic accent, icon, supporting copy) so the user notices it.
 */
export function DigestPreferenceControl() {
  const { data: settings, isLoading } = useDigestSettings();
  const { mutate, isPending } = useUpdateDigestSettingsMutation();

  if (isLoading) {
    return <Skeleton className="h-20 rounded-lg" />;
  }

  const enabled = settings?.enabled ?? false;
  const frequency = settings?.frequency ?? 'weekly';

  return (
    <div className="bg-card border-border flex items-center gap-4 rounded-lg border p-4">
      <div className="min-w-0 flex-1">
        <p className="font-display text-sm font-semibold text-[#121212]">Email news digest</p>
        <p className="mt-0.5 text-xs leading-snug text-[#616161]">
          Get a periodic email summarising the latest news about this company.
        </p>
      </div>

      {/* Frequency selector — inline segmented control, only visible when enabled.
          Rendered in-flow (no portal) so it stays clickable inside the z-100 detail panel. */}
      {enabled && (
        <div
          role="radiogroup"
          aria-label="Digest frequency"
          className="border-border flex shrink-0 items-center gap-0.5 rounded-full border p-0.5"
        >
          {FREQUENCY_OPTIONS.map(option => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={frequency === option}
              disabled={isPending}
              onClick={() => mutate({ frequency: option })}
              className={cn(
                'font-display rounded-full px-2.5 py-1 text-xs font-medium capitalize transition-colors disabled:opacity-50',
                FOCUS_RING_CLS,
                frequency === option
                  ? 'bg-[#18181b] text-white'
                  : 'text-[#616161] hover:text-[#121212]',
              )}
            >
              {option}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label="Toggle email news digest"
        disabled={isPending}
        onClick={() => mutate({ enabled: !enabled })}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200',
          FOCUS_RING_CLS,
          'disabled:cursor-not-allowed disabled:opacity-50',
          enabled ? 'bg-[#18181b]' : 'bg-[rgba(17,17,17,0.2)]',
        )}
      >
        <span
          className={cn(
            'pointer-events-none block h-5 w-5 rounded-full bg-white ring-0 transition-transform duration-200',
            enabled ? 'translate-x-5' : 'translate-x-0',
          )}
        />
      </button>
    </div>
  );
}
