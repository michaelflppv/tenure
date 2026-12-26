/**
 * @fileoverview Application workspace summary card.
 *
 * Card showing the applicant's application pipeline count
 * (saved, applied, interviews, offers, accepted, rejected).
 */

import { Link } from 'react-router';
import { useReducedMotion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { useCountUp } from '@/components/landing/hooks/useCountUp';
import { useApplicationStageMetrics } from '@/hooks/useApplicationStageMetrics';

/** A single stat tile: count-up value (accent when non-zero) above an uppercase label. */
function MetricTile({
  value,
  label,
  isLoading,
  reduceMotion,
}: {
  value: number;
  label: string;
  isLoading: boolean;
  reduceMotion: boolean;
}) {
  const display = useCountUp(value, !isLoading, reduceMotion);

  return (
    <div className="bg-card border-border flex min-h-20 flex-col items-center justify-center rounded-lg border px-3 py-4 text-center">
      <p
        className={cn(
          'font-display text-2xl leading-none font-bold tabular-nums',
          value > 0 ? 'text-[#3B71CA]' : 'text-smoke',
        )}
      >
        {isLoading ? '…' : display}
      </p>
      <p className="font-display mt-2 text-xs leading-tight tracking-wide text-[#616161] uppercase">
        {label}
      </p>
    </div>
  );
}

export function ApplicationWorkspaceCard() {
  const { metrics, hasAnyCount, isLoading, isError } = useApplicationStageMetrics();
  const reduceMotion = useReducedMotion() ?? false;
  const kanbanMetrics = metrics.slice(0, 4);
  const offerMetrics = metrics.slice(4);

  return (
    <div className="bg-card border-border rounded-lg border p-6">
      <h3 className="font-display text-ink text-base font-semibold">Application Workspace</h3>
      <p className="text-smoke mt-1 mb-4 text-sm">
        {isError
          ? 'Unable to load your application counts right now.'
          : 'Current counts across your application workflow.'}
      </p>

      {isLoading || hasAnyCount ? (
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {kanbanMetrics.map(m => (
              <MetricTile
                key={m.stage}
                value={m.count}
                label={m.stage}
                isLoading={isLoading}
                reduceMotion={reduceMotion}
              />
            ))}
          </div>

          <div className="border-border border-t pt-4">
            <p className="font-display text-smoke mb-3 text-xs leading-tight tracking-wide uppercase">
              Offer Results
            </p>
            <div className="grid grid-cols-2 gap-3">
              {offerMetrics.map(m => (
                <MetricTile
                  key={m.stage}
                  value={m.count}
                  label={m.stage === 'Accepted' ? 'Accepted Offers' : 'Rejected Offers'}
                  isLoading={isLoading}
                  reduceMotion={reduceMotion}
                />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="border-border flex flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center">
          <p className="font-display text-ink mb-2 text-sm font-semibold">No applications yet</p>
          <p className="text-smoke max-w-md text-sm">
            Start browsing postings and keep interesting opportunities now.
          </p>
          <Link
            to="/applicant"
            className={cn(
              'border-border hover:bg-sand text-ink mt-6 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
              FOCUS_RING_CLS,
            )}
          >
            Browse Jobs
          </Link>
        </div>
      )}
    </div>
  );
}
