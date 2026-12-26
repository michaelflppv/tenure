/**
 * @fileoverview Shared selectable plan-tier card.
 */

import { Link } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';

const ACCENT = '#3B71CA';

export interface PlanCardProps {
  title: string;
  subtitle?: string;
  priceLabel: string;
  priceSubLabel: string;
  features: readonly string[];
  featured?: boolean;
  /** Optional promotional pill shown next to the eyebrow (e.g. "Get 6 months free!"). */
  badge?: string;
  ctaLabel: string;
  loadingLabel?: string;
  isLoading?: boolean;
  disabled?: boolean;
  /** Fades the card to a dimmed opacity while a sibling card is hovered. */
  dimmed?: boolean;
  onHoverStart?: () => void;
  onHoverEnd?: () => void;
  /** Action mode: clicking anywhere on the card runs this handler immediately. */
  onSelect?: () => void;
  /** Link mode: clicking anywhere on the card navigates here (for contexts without an authenticated action to run, e.g. the public landing page). */
  href?: string;
}

const MotionLink = motion(Link);

/** One selectable or linkable plan option. */
export function PlanCard({
  title,
  subtitle,
  priceLabel,
  priceSubLabel,
  features,
  featured = false,
  badge,
  ctaLabel,
  loadingLabel,
  isLoading = false,
  disabled = false,
  dimmed = false,
  onHoverStart,
  onHoverEnd,
  onSelect,
  href,
}: PlanCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const accentColor = featured ? ACCENT : '#616161';

  const sharedProps = {
    onHoverStart,
    onHoverEnd,
    whileHover: !disabled ? { y: -4 } : undefined,
    whileTap: !disabled ? { scale: 0.98 } : undefined,
    animate: { opacity: prefersReducedMotion || !dimmed ? 1 : 0.45 },
    transition: {
      default: { type: 'spring' as const, stiffness: 320, damping: 24 },
      opacity: { duration: 0.25, ease: 'easeOut' as const },
    },
    className: cn(
      'bg-card border-border flex h-full min-h-[28rem] flex-col overflow-hidden rounded-lg border text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60',
      FOCUS_RING_CLS,
    ),
  };

  const content = (
    <>
      {/* Header */}
      <div className="border-border flex flex-col border-b px-8 py-7">
        <p
          className="font-display mb-3 text-xs tracking-widest uppercase"
          style={{ color: accentColor }}
        >
          {featured ? '[ Premium ]' : '[ Free ]'}
        </p>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-ink text-2xl font-bold">{title}</h2>
            {badge && (
              <span className="font-display bg-data shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium tracking-wide text-white">
                {badge}
              </span>
            )}
          </div>
          <p
            className="shrink-0 font-serif text-4xl font-bold tabular-nums"
            style={{ color: featured ? ACCENT : '#121212' }}
          >
            {priceLabel}
          </p>
        </div>
        <div className="mt-1 flex items-start justify-between gap-4">
          <div className="flex-1">
            {subtitle && <p className="text-smoke text-sm">{subtitle}</p>}
          </div>
          <p className="text-smoke shrink-0 text-sm">{priceSubLabel}</p>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col px-8 py-6">
        <p className="font-display text-smoke mb-4 text-xs tracking-widest uppercase">
          What's included
        </p>
        <ul className="flex flex-1 flex-col gap-3">
          {features.map(f => (
            <li key={f} className="text-smoke flex items-start gap-2.5 text-sm">
              <span
                className="mt-2 h-px w-3 shrink-0"
                style={{ background: accentColor }}
                aria-hidden="true"
              />
              {f}
            </li>
          ))}
        </ul>

        <div className="mt-6">
          <div
            className={cn(
              'flex w-full items-center justify-center rounded-full px-4 py-3 text-sm font-semibold transition-colors',
              featured ? 'bg-charcoal text-white' : 'border-border text-ink border',
            )}
          >
            {isLoading ? loadingLabel : ctaLabel}
          </div>
        </div>
      </div>
    </>
  );

  if (href) {
    return (
      <MotionLink to={href} {...sharedProps}>
        {content}
      </MotionLink>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-busy={isLoading}
      {...sharedProps}
    >
      {content}
    </motion.button>
  );
}
