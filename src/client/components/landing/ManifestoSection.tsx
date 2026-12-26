/**
 * @fileoverview Editorial manifesto section for the Tenure public landing page.
 */

import { useRef } from 'react';
import { motion, useReducedMotion, useInView } from 'framer-motion';
import { splitWords } from '@/components/landing/utils';
import { EASING_STANDARD, SECTION_LABEL_CLS } from '@/components/landing/types.ts';
import { useParallax } from '@/components/landing/hooks/useParallax';

/** Text of the main manifesto headline. */
const HEADLINE_TEXT = 'In 14 days, you map every application. In 14 weeks, you land the role.';

/** Stat pill labels displayed at the bottom of the section. */
const STAT_PILLS = ['3 stage columns', 'AI digest', 'Live pipeline'];

/**
 * Warm-toned editorial section that sits between HeroSection and FeatureSection
 * on the Tenure public landing page.
 *
 * @returns The landing manifesto section.
 */
export function ManifestoSection() {
  const disabled = useReducedMotion() ?? false;

  /** Single ref drives both in-view triggers and scroll parallax for this section. */
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: false, amount: 0.3 });

  /**
   * Parallax: headline drifts +40px → -40px over the section's viewport dwell.
   * Because it moves slower than the page scroll, it reads as deeper / floating.
   */
  const headlineY = useParallax(sectionRef, [40, -40]);

  const headlineWords = splitWords(HEADLINE_TEXT);

  return (
    <section
      ref={sectionRef}
      className="flex min-h-dvh flex-col justify-center px-8 py-24 sm:px-14"
    >
      {/* Section label */}
      <p className={`${SECTION_LABEL_CLS} mb-16`}>Why Tenure</p>

      {/* Main headline — wrapped in a parallax layer */}
      <motion.div style={{ y: headlineY }} className="mb-20">
        <h2
          className="text-ink font-serif text-4xl leading-tight tracking-tight text-balance sm:text-5xl lg:text-6xl"
          aria-label={HEADLINE_TEXT}
        >
          {headlineWords.map(({ word, key }, index) => (
            /*
             * Mask-curtain technique: the outer span clips overflow so the
             * inner word is invisible below the baseline. The inner motion.span
             * rises from y:105% to y:0, appearing to emerge from behind a floor.
             */
            <span
              key={key}
              aria-hidden="true"
              style={{
                display: 'inline-block',
                overflow: 'hidden',
                verticalAlign: 'bottom',
                marginRight: '0.3em',
                paddingBottom: '0.12em',
              }}
            >
              <motion.span
                style={{ display: 'inline-block' }}
                initial={{ y: disabled ? 0 : '105%' }}
                animate={isInView ? { y: 0 } : { y: disabled ? 0 : '105%' }}
                transition={{
                  duration: 0.65,
                  ease: EASING_STANDARD,
                  delay: disabled ? 0 : index * 0.045,
                }}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </h2>
      </motion.div>

      {/* Stat pills row */}
      <div className="mt-4 flex flex-wrap gap-3">
        {STAT_PILLS.map((label, index) => (
          <motion.span
            key={label}
            className="font-display border-border bg-paper text-ink rounded-full border px-4 py-2 text-xs font-medium tracking-wide uppercase"
            initial={{ opacity: 0, x: disabled ? 0 : -20 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: disabled ? 0 : -20 }}
            transition={{
              duration: 0.5,
              ease: EASING_STANDARD,
              delay: 0.3 + index * 0.12,
            }}
          >
            {label}
          </motion.span>
        ))}
      </div>
    </section>
  );
}
