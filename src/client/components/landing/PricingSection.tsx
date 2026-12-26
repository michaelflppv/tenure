/**
 * @fileoverview Pricing section for the Tenure public landing page.
 */

import { useState, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion, useInView } from 'framer-motion';
import { splitWords } from '@/components/landing/utils';
import { LANDING_HREFS, resolveLandingHref } from '@/components/landing/routes';
import type { LandingHrefOptions } from '@/components/landing/routes';
import { EASING_STANDARD, Audience, SECTION_LABEL_CLS } from '@/components/landing/types.ts';
import type { Tier } from '@/components/landing/types';
import { PlanCard } from '@/components/PlanCard';
import { AudienceTabSwitcher } from '@/components/landing/AudienceTabSwitcher';
import { useAuth } from '@/hooks/useAuth';

/** Pricing tiers shown when the Applicants tab is active. */
const APPLICANT_TIERS: readonly Tier[] = [
  {
    id: 'free',
    name: 'Free',
    price: '€0',
    period: 'For the first 6 months',
    cta: 'Get started',
    features: [
      'Unlimited Kanban application tracker',
      'AI-tailored job search and filtering',
      'Application Document Storage',
    ],
    featured: false,
  },
  {
    id: 'applicant-pro',
    name: 'Pro',
    price: '€9',
    period: 'per month after the free period',
    cta: 'Upgrade to Pro',
    features: [
      'Company news feed per application',
      'AI-generated company summaries',
      'Unlimited role comparisons',
    ],
    featured: true,
    badge: 'Get 6 months free!',
  },
];

/** Pricing tiers shown when the Companies tab is active. */
const COMPANY_TIERS: readonly Tier[] = [
  {
    id: 'free-company',
    name: 'Free',
    price: '€0',
    period: 'per month',
    cta: 'Get started',
    features: [
      'Company profile management',
      'Job posting management',
      'Applicant pipeline view',
      'Basic application count metrics',
    ],
    featured: false,
  },
  {
    id: 'company',
    name: 'Pro',
    price: '€149',
    period: 'per month',
    cta: 'Upgrade to Pro',
    features: ['Market analytics dashboard', 'Benefits benchmarking', 'Pipeline benchmarking'],
    featured: true,
  },
];

/**
 * Per-tier auth-aware href map.
 * Subscription tiers route authenticated users directly to their billing page.
 */
const TIER_HREFS: Record<string, LandingHrefOptions> = {
  free: LANDING_HREFS.applicantRegistration,
  'applicant-pro': LANDING_HREFS.applicantSubscription,
  'free-company': LANDING_HREFS.companyRegistration,
  company: LANDING_HREFS.companySubscription,
};

/** Text of the pricing section headline. */
const HEADLINE = 'Where you fit in';

/**
 * Renders one animated headline line with per-word stagger.
 *
 * @param words - Split headline words with stable React keys.
 * @param reduced - Whether reduced-motion mode should suppress translation.
 * @param headingInView - Whether the heading has entered the viewport.
 * @param delayOffset - Number of words to offset the stagger delay by.
 * @returns Animated headline word elements.
 */
function renderHeadlineWords(
  words: ReturnType<typeof splitWords>,
  reduced: boolean,
  headingInView: boolean,
  delayOffset = 0,
) {
  return words.map(({ word, key }, index) => (
    <motion.span
      key={key}
      aria-hidden="true"
      style={{ display: 'inline-block', marginRight: '0.3em' }}
      initial={{ opacity: 0, y: reduced ? 0 : 50, color: '#121212' }}
      animate={
        headingInView
          ? { opacity: 1, y: 0, color: '#121212' }
          : { opacity: 0, y: reduced ? 0 : 50, color: '#121212' }
      }
      transition={{
        duration: 0.6,
        ease: EASING_STANDARD,
        delay: (delayOffset + index) * 0.04,
      }}
    >
      {word}
    </motion.span>
  ));
}

/**
 * Editorial pricing section for the Tenure public landing page.
 *
 * @returns The landing pricing section.
 */
export function PricingSection({
  audience,
  onAudienceChange,
}: {
  audience: Audience;
  onAudienceChange: (audience: Audience) => void;
}) {
  const reduced = useReducedMotion() ?? false;
  const { user } = useAuth();

  /** Which column is currently hovered, so the sibling card can fade — mirrors choose-plan's PlanCard behavior. */
  const [hoveredCard, setHoveredCard] = useState<'left' | 'right' | null>(null);

  const tiers = audience === Audience.Applicant ? APPLICANT_TIERS : COMPANY_TIERS;

  const headingRef = useRef<HTMLDivElement>(null);
  const headingInView = useInView(headingRef, { once: false, amount: 0.3 });

  const hrRef = useRef<HTMLDivElement>(null);
  const hrInView = useInView(hrRef, { once: true, amount: 0.8 });

  const colsRef = useRef<HTMLDivElement>(null);
  const colsInView = useInView(colsRef, { once: true, amount: 0.1 });

  const line1Words = splitWords(HEADLINE);

  /** Auth-aware hrefs pre-resolved for all tiers. */
  const hrefs: Record<string, string> = Object.fromEntries(
    [...APPLICANT_TIERS, ...COMPANY_TIERS].map(tier => [
      tier.id,
      resolveLandingHref(user, TIER_HREFS[tier.id]),
    ]),
  );

  return (
    <section className="flex min-h-dvh flex-col justify-center px-8 py-24 sm:px-14">
      {/* Section label */}
      <p className={`${SECTION_LABEL_CLS} mb-12`}>Pricing</p>

      {/* Animated headline */}
      <div ref={headingRef} className="mb-16">
        <h2
          className="text-ink font-serif text-4xl leading-tight tracking-tight text-balance sm:text-5xl lg:text-6xl"
          aria-label={HEADLINE}
        >
          {renderHeadlineWords(line1Words, reduced, headingInView)}
        </h2>
      </div>

      {/* Full-width HR — draws left-to-right on scroll */}
      <div ref={hrRef}>
        <motion.div
          className="h-px w-full"
          style={{ background: '#e8e8e6', transformOrigin: 'left' }}
          initial={{ scaleX: reduced ? 1 : 0 }}
          animate={hrInView ? { scaleX: 1 } : {}}
          transition={{ duration: 0.5, ease: EASING_STANDARD }}
        />
      </div>

      {/* Audience tab switcher */}
      <motion.div
        className="mt-10 mb-10"
        initial={{ opacity: 0 }}
        animate={hrInView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.4, delay: 0.25, ease: EASING_STANDARD }}
      >
        <AudienceTabSwitcher
          activeTab={audience}
          onTabChange={onAudienceChange}
          layoutId="pricing-tab-indicator"
          activeColor="#121212"
          inactiveColor="#616161"
          indicatorColor="#18181b"
        />
      </motion.div>

      {/* Two-column tier split — Free | Pro */}
      <div
        ref={colsRef}
        className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-6 md:grid-cols-2"
        onMouseLeave={() => setHoveredCard(null)}
      >
        {/* Left column — Free tier */}
        <motion.div
          className="h-full"
          initial={{ opacity: 0, x: reduced ? 0 : -60 }}
          animate={colsInView ? { opacity: 1, x: 0 } : { opacity: 0, x: reduced ? 0 : -60 }}
          transition={{ duration: 0.55, ease: EASING_STANDARD }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`left-${audience}`}
              className="h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: reduced ? 0 : -8 }}
              transition={{ duration: 0.18, ease: EASING_STANDARD }}
            >
              <PlanCard
                title={tiers[0].name}
                priceLabel={tiers[0].price}
                priceSubLabel={tiers[0].period}
                features={tiers[0].features}
                featured={tiers[0].featured}
                badge={tiers[0].badge}
                ctaLabel={tiers[0].cta}
                href={hrefs[tiers[0].id]}
                dimmed={hoveredCard === 'right'}
                onHoverStart={() => setHoveredCard('left')}
                onHoverEnd={() => setHoveredCard(null)}
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Right column — Pro tier */}
        <motion.div
          className="h-full"
          initial={{ opacity: 0, x: reduced ? 0 : 60 }}
          animate={colsInView ? { opacity: 1, x: 0 } : { opacity: 0, x: reduced ? 0 : 60 }}
          transition={{ duration: 0.55, delay: 0.1, ease: EASING_STANDARD }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`right-${audience}`}
              className="h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: reduced ? 0 : -8 }}
              transition={{ duration: 0.18, ease: EASING_STANDARD }}
            >
              <PlanCard
                title={tiers[1].name}
                priceLabel={tiers[1].price}
                priceSubLabel={tiers[1].period}
                features={tiers[1].features}
                featured={tiers[1].featured}
                badge={tiers[1].badge}
                ctaLabel={tiers[1].cta}
                href={hrefs[tiers[1].id]}
                dimmed={hoveredCard === 'left'}
                onHoverStart={() => setHoveredCard('right')}
                onHoverEnd={() => setHoveredCard(null)}
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
