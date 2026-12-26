/**
 * @fileoverview Shared, feature-agnostic upgrade-to-Premium dialog.
 */

import { Link } from 'react-router';
import { ModalDialog } from '@/components/ModalDialog.tsx';
import { useUpgradePromptStore, type UpgradeFeatureKey } from '@/store/upgradePromptStore';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/models/auth';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';

const COPY: Record<UpgradeFeatureKey, { title: string; body: string }> = {
  aiSummary: {
    title: 'AI summaries are a Premium feature',
    body: 'Company summaries are generated from ingested news articles and refreshed automatically. Upgrade to Premium to unlock them for every company you track.',
  },
  newsLimit: {
    title: "You've reached the Free news limit",
    body: 'Free accounts see the latest 10 articles per company. Upgrade to Premium for the full, unlimited news history.',
  },
  comparisonLimit: {
    title: 'Comparison selection limit reached',
    body: 'Free plan comparisons are limited to 3 applications at a time. Upgrade to Premium to compare as many as you like.',
  },
  analytics: {
    title: 'Analytics is a Premium feature',
    body: 'The candidate-demand dashboard, including KPIs, funnels, posting performance, and trends, is available on the Premium plan.',
  },
};

/** Renders the shared upgrade dialog, driven entirely by the global upgrade-prompt store. */
export function UpgradePromptDialog() {
  const isOpen = useUpgradePromptStore(s => s.isOpen);
  const featureKey = useUpgradePromptStore(s => s.featureKey);
  const closeUpgradePrompt = useUpgradePromptStore(s => s.closeUpgradePrompt);
  const dismissFeature = useUpgradePromptStore(s => s.dismissFeature);
  const { user } = useAuth();

  const subscriptionPath =
    user?.userRole === UserRole.Company ? '/company/subscription' : '/applicant/subscription';

  const copy = featureKey ? COPY[featureKey] : null;

  function handleDismiss() {
    if (featureKey && user) dismissFeature(user.userId, featureKey);
    closeUpgradePrompt();
  }

  return (
    <ModalDialog
      open={isOpen && !!copy}
      onClose={closeUpgradePrompt}
      titleId="upgrade-prompt-title"
      title={copy?.title ?? ''}
    >
      {copy && (
        <>
          <p className="text-muted-foreground mb-6 text-sm leading-relaxed">{copy.body}</p>

          <div className="flex flex-col gap-2">
            <Link
              to={subscriptionPath}
              onClick={closeUpgradePrompt}
              className={cn(
                'bg-charcoal flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#27272a]',
                FOCUS_RING_CLS,
              )}
            >
              Upgrade to Pro
            </Link>
            <button
              type="button"
              onClick={handleDismiss}
              className={cn(
                'border-border text-foreground hover:bg-muted flex items-center justify-center rounded-full border px-4 py-2.5 text-sm font-medium transition-colors',
                FOCUS_RING_CLS,
              )}
            >
              Don't show this again
            </button>
          </div>
        </>
      )}
    </ModalDialog>
  );
}
