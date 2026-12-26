import { useState } from 'react';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { GHOST_BTN_CLS, PRIMARY_BTN_CLS } from '@/components/company/types';
import { useCreateCheckoutSession } from '../hooks/useCheckout';
import type { JobPosting } from '../models/jobPosting';
import type { CreateCheckoutSessionPayload } from '@/api/checkout';

type PromotionDuration = '14' | '31' | '60';

interface Tier {
  duration: PromotionDuration;
  label: string;
  description: string;
  popular?: boolean;
}

const TIERS: Tier[] = [
  {
    duration: '14',
    label: '14 days',
    description: 'Ideal for urgent roles. Give your posting a short boost at the top.',
  },
  {
    duration: '31',
    label: '31 days',
    description: 'The most popular option. Full month of elevated visibility.',
    popular: true,
  },
  {
    duration: '60',
    label: '60 days',
    description: 'Maximum exposure. Best for hard-to-fill or senior positions.',
  },
];

interface PromoteJobModalProps {
  posting: JobPosting;
  onClose: () => void;
}

export default function PromoteJobModal({ posting, onClose }: PromoteJobModalProps) {
  const [selectedDuration, setSelectedDuration] = useState<PromotionDuration>('31');
  const [error, setError] = useState<string | null>(null);

  const { mutate: checkout, isPending } = useCreateCheckoutSession();

  const selectedTier = TIERS.find(t => t.duration === selectedDuration)!;

  function handleConfirm() {
    setError(null);

    const checkoutSessionPayload: CreateCheckoutSessionPayload = {
      purchaseType: 'JobPromotion',
      jobPostingId: posting.id,
      promotionDuration: selectedDuration,
    };

    checkout(checkoutSessionPayload, {
      onError: err => {
        setError(
          err instanceof Error ? err.message : 'Failed to start checkout. Please try again.',
        );
      },
    });
  }

  return (
    /* Backdrop — clicking outside closes the modal */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      {/* Modal panel */}
      <div
        className="bg-paper relative flex w-full max-w-lg flex-col overflow-hidden rounded-lg"
        onClick={e => e.stopPropagation()}
      >
        {/* ── Header ────────────────────────────────────────────────────── */}
        <div className="border-border flex items-start justify-between border-b px-6 py-4">
          <div>
            <h2 className="font-display text-ink text-base font-semibold">Promote Job Posting</h2>
            <p className="text-smoke mt-0.5 max-w-xs truncate text-sm">{posting.title}</p>
          </div>
          <button
            onClick={onClose}
            className={cn(
              'font-display text-smoke hover:bg-sand hover:text-ink ml-4 shrink-0 rounded-full px-2 py-1 text-xs transition-colors',
              FOCUS_RING_CLS,
            )}
            aria-label="Close"
          >
            [ ✕ ]
          </button>
        </div>

        {/* ── Body ──────────────────────────────────────────────────────── */}
        <div className="space-y-3 px-6 py-5">
          <p className="text-smoke text-sm">
            Promoted postings are surfaced prominently to applicants for the selected duration.
            Choose the tier that fits your hiring timeline.
          </p>

          {/* Tier cards */}
          <div className="flex flex-col gap-2.5 pt-1">
            {TIERS.map(tier => {
              const isSelected = tier.duration === selectedDuration;
              return (
                <button
                  key={tier.duration}
                  id={`promo-tier-${tier.duration}`}
                  type="button"
                  onClick={() => setSelectedDuration(tier.duration)}
                  className={cn(
                    'relative flex w-full items-start gap-4 rounded-lg border p-4 text-left transition-all',
                    isSelected
                      ? 'border-charcoal bg-charcoal/5 ring-charcoal ring-1'
                      : 'border-border bg-paper hover:border-smoke hover:bg-sand',
                    FOCUS_RING_CLS,
                  )}
                >
                  {/* Selection indicator */}
                  <span
                    className={[
                      'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                      isSelected ? 'border-charcoal bg-charcoal' : 'border-smoke bg-paper',
                    ].join(' ')}
                  >
                    {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </span>

                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-ink text-sm font-semibold">
                        {tier.label}
                      </span>
                      {tier.popular && (
                        <span className="font-display bg-charcoal rounded-full px-2 py-0.5 text-[10px] font-medium tracking-wide text-white">
                          POPULAR
                        </span>
                      )}
                    </div>
                    <p className="text-smoke mt-0.5 text-sm">{tier.description}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* What's included */}
          <div className="bg-sand rounded-lg px-4 py-3">
            <p className="font-display text-ink mb-1.5 text-xs font-medium">What's included</p>
            <ul className="space-y-1">
              {[
                'Featured placement at the top of applicant search results',
                'Highlighted "Promoted" badge on the posting card',
                'Promotion activates immediately after payment',
              ].map(item => (
                <li key={item} className="text-smoke flex items-start gap-2 text-xs">
                  <span aria-hidden className="text-data mt-0.5 shrink-0 font-semibold">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Stripe redirect notice */}
          <p className="text-smoke text-xs">
            You'll be redirected to Stripe's secure checkout to complete payment.
          </p>

          {/* Error message */}
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* ── Footer ────────────────────────────────────────────────────── */}
        <div className="border-border flex items-center justify-end gap-2 border-t px-6 py-4">
          <button
            type="button"
            className={cn(GHOST_BTN_CLS, 'rounded-full')}
            onClick={onClose}
            disabled={isPending}
          >
            Cancel
          </button>
          <button
            id="promo-confirm-btn"
            type="button"
            className={cn(PRIMARY_BTN_CLS, 'bg-charcoal hover:bg-charcoal/90 rounded-full')}
            onClick={handleConfirm}
            disabled={isPending}
          >
            {isPending ? 'Redirecting…' : `Promote for ${selectedTier.label} →`}
          </button>
        </div>
      </div>
    </div>
  );
}
