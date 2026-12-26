/** @fileoverview Compact subscription badges shown beside the applicant name. */

interface SubscriptionBadgeProps {
  className?: string;
}

/** Highlights an active premium subscription in the accent colour. */
export function PremiumSubscriptionBadge({ className }: SubscriptionBadgeProps) {
  return (
    <span
      aria-label="Premium subscription"
      className={[
        'font-display inline-flex items-center rounded-full border border-[#3B71CA]/30 bg-[#3B71CA]/10 px-2 py-0.5 text-[10px] font-semibold tracking-widest text-[#3B71CA] uppercase',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      Premium
    </span>
  );
}

/** Neutral badge indicating the applicant is on the free plan. */
export function FreeSubscriptionBadge({ className }: SubscriptionBadgeProps) {
  return (
    <span
      aria-label="Free plan"
      className={[
        'font-display border-border bg-sand inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-widest text-[#616161] uppercase',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      Free
    </span>
  );
}
