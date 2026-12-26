/**
 * @fileoverview Locked-state placeholder shown instead of the real analytics
 * dashboard for non-Premium companies.
 */

import { Link } from 'react-router';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { useFireUpgradePromptOnce } from '@/hooks/useFireUpgradePromptOnce';

export function AnalyticsLockedPanel() {
  useFireUpgradePromptOnce(true, 'analytics');

  return (
    <section className="bg-card border-border flex min-h-[55vh] items-center justify-center rounded-lg border border-dashed px-6 py-12">
      <div className="flex max-w-md flex-col items-center text-center">
        <p className="font-display text-smoke mb-2 text-xs tracking-widest uppercase">
          [ Analytics ]
        </p>
        <h2 className="font-display text-ink text-base font-semibold">
          Candidate demand dashboard is a Premium feature
        </h2>
        <p className="text-smoke mt-3 text-sm leading-6">
          KPIs, stage funnels, posting performance, and application trends are available on the
          Premium plan. Upgrade to unlock full visibility into candidate demand.
        </p>

        <Link
          to="/company/subscription"
          className={cn(
            'bg-charcoal hover:bg-charcoal/90 mt-6 rounded-full px-4 py-2 text-sm font-semibold text-white transition-colors',
            FOCUS_RING_CLS,
          )}
        >
          Upgrade to Pro
        </Link>
      </div>
    </section>
  );
}
