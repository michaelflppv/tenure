/**
 * @fileoverview Hero section for the Tenure public landing page.
 */

import { useRef } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, motion, useReducedMotion, useInView } from 'framer-motion';
import { FOCUS_RING_CLS } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { EASING_SMOOTH, Audience } from '@/components/landing/types.ts';
import { LANDING_HREFS, resolveLandingHref } from '@/components/landing/routes';
import type { LandingHrefOptions } from '@/components/landing/routes';
import { HeroIntelligencePanel } from '@/components/landing/HeroIntelligencePanel';
import { KanbanBoardMock } from '@/components/landing/feature-mocks/KanbanBoardMock';
import { AudienceTabSwitcher } from '@/components/landing/AudienceTabSwitcher';

/** Per-audience hero copy and destination. */
interface HeroCopy {
  readonly headline: string;
  readonly subtext: string;
  readonly cta: string;
  readonly href: LandingHrefOptions;
}

const HERO_COPY: Record<Audience, HeroCopy> = {
  [Audience.Applicant]: {
    headline: 'Every application, measured.',
    subtext:
      'Tenure turns a scattered job search into one clear board — every stage, every company, and every next step in a single editorial workspace.',
    cta: 'Start tracking',
    href: LANDING_HREFS.applicantRegistration,
  },
  [Audience.Company]: {
    headline: 'Hire with full visibility.',
    subtext:
      'Every applicant, every posting, and every signal in one workspace — so qualified people never slip through the pipeline unnoticed.',
    cta: 'Post a role',
    href: LANDING_HREFS.companyRegistration,
  },
};

/**
 * Hero for the Tenure public landing page.
 *
 * @returns The landing hero section.
 */
export function HeroSection({
  audience,
  onAudienceChange,
}: {
  audience: Audience;
  onAudienceChange: (audience: Audience) => void;
}) {
  const reduced = useReducedMotion() ?? false;
  const { user } = useAuth();

  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.2 });

  const copy = HERO_COPY[audience];
  const ctaHref = resolveLandingHref(user, copy.href);

  /** Scrolls to the on-page Features chapter that LandingPage renders below the hero. */
  const scrollToFeatures = () => {
    document.getElementById('features')?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  /** Entrance transition shared by the stacked hero elements. */
  const entrance = (delay: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : 16 },
    animate: inView ? { opacity: 1, y: 0 } : { opacity: 0, y: reduced ? 0 : 16 },
    transition: { duration: 0.7, ease: EASING_SMOOTH, delay: reduced ? 0 : delay },
  });

  return (
    <section ref={sectionRef} className="flex flex-col">
      {/* Centered text stack on the parchment canvas. */}
      <div
        className="flex flex-col items-center px-8 pb-20 text-center sm:px-14"
        style={{ paddingTop: 'calc(var(--nav-height) + 5rem)' }}
      >
        {/* Announcement pill */}
        <motion.span
          {...entrance(0)}
          className="font-display border-border bg-paper text-ink inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide"
        >
          Applicant tracking, reimagined
        </motion.span>

        {/* Audience switch */}
        <motion.div {...entrance(0.08)} className="mt-8">
          <AudienceTabSwitcher
            activeTab={audience}
            onTabChange={onAudienceChange}
            layoutId="hero-tab-indicator"
            activeColor="#121212"
            inactiveColor="#616161"
            indicatorColor="#18181b"
          />
        </motion.div>

        {/* Serif display headline + sans subtext crossfade on audience swap. */}
        <div className="mt-8 flex min-h-[14rem] flex-col items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={audience}
              className="flex flex-col items-center"
              initial={{ opacity: 0, y: reduced ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduced ? 0 : -10 }}
              transition={{ duration: 0.35, ease: EASING_SMOOTH }}
            >
              <h1 className="text-ink max-w-4xl font-serif text-5xl leading-[1.04] tracking-tight text-balance sm:text-6xl lg:text-7xl">
                {copy.headline}
              </h1>
              <p className="text-smoke mt-7 max-w-xl text-base leading-relaxed">{copy.subtext}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* CTA pair — charcoal primary pill + ghost outline pill. */}
        <motion.div
          {...entrance(0.16)}
          className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
        >
          <Link
            to={ctaHref}
            className={`font-display bg-charcoal text-paper inline-flex items-center justify-center rounded-full px-6 py-2.5 text-sm font-medium tracking-wide transition-opacity hover:opacity-90 ${FOCUS_RING_CLS}`}
          >
            {copy.cta}
          </Link>
          <button
            type="button"
            onClick={scrollToFeatures}
            className={`font-display border-border bg-paper text-ink hover:bg-sand inline-flex items-center justify-center rounded-full border px-6 py-2.5 text-sm font-medium tracking-wide transition-colors ${FOCUS_RING_CLS}`}
          >
            Explore features
          </button>
        </motion.div>

        {/* Trust line */}
        <motion.p
          {...entrance(0.24)}
          className="font-display text-smoke mt-8 text-xs tracking-wide"
        >
          Free to start — no card required.
        </motion.p>
      </div>

      {/* Hero dashboard floated on a dark gradient stage (Midday / img.png). */}
      <div className="relative z-10 w-full px-6 pb-28 sm:px-14">
        <div className="relative mx-auto max-w-6xl overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1671159593357-ee577a598f71?auto=format&fit=crop&w=2400&q=80"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: 'rgba(18,18,20,0.18)' }}
          />
          <div className="relative flex justify-center p-6 sm:p-14">
            {audience === Audience.Applicant ? (
              <div className="flex w-full max-w-5xl flex-col items-center">
                <div className="border-border w-full overflow-hidden border">
                  <KanbanBoardMock />
                </div>
                <Link
                  to="/applicant"
                  className={`mt-10 font-display border-border bg-paper text-ink hover:bg-sand inline-flex items-center justify-center rounded-full border px-6 py-2.5 text-sm font-medium tracking-wide transition-colors shadow-sm ${FOCUS_RING_CLS}`}
                >
                  Browse live job board &rarr;
                </Link>
              </div>
            ) : (
              <HeroIntelligencePanel />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
