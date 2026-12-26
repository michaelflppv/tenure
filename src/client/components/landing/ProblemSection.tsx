/**
 * @fileoverview Editorial problem-statement section for the Tenure landing page.
 */

import { useRef } from 'react';
import { motion, useReducedMotion, useInView } from 'framer-motion';
import { EASING_STANDARD, SECTION_LABEL_CLS } from '@/components/landing/types';

const APPLICANT = {
  headline: '40 applications.\nOne inbox.\nZero clarity.',
  body: 'Job seekers apply across dozens of roles and lose track within weeks. Stages blur. Companies go silent. You never know where you actually stand.',
} as const;

const COMPANY = {
  headline: 'Good candidates\nfall through.',
  body: 'Hiring teams scatter applicants across inboxes, spreadsheets, and Slack threads. The pipeline breaks under load — and qualified people slip away unnoticed.',
} as const;

/**
 * Renders the dual-audience problem statement section on the Tenure landing page.
 *
 * @returns The problem section element.
 */
export function ProblemSection() {
  const disabled = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });

  return (
    <section ref={sectionRef} className="px-8 py-24 sm:px-14">
      {/* Section label */}
      <p className={`${SECTION_LABEL_CLS} mb-16`}>The Problem</p>

      {/* Two-column problem statements */}
      <div className="grid grid-cols-1 gap-16 md:grid-cols-2 md:gap-24">
        {/* Applicant column */}
        <motion.div
          initial={{ opacity: 0, y: disabled ? 0 : 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASING_STANDARD }}
        >
          <p className="font-display text-smoke mb-3 text-xs tracking-widest uppercase">
            For applicants
          </p>
          <h3
            className="text-ink mb-6 font-serif text-3xl leading-tight tracking-tight text-balance sm:text-4xl"
            style={{ whiteSpace: 'pre-line' }}
          >
            {APPLICANT.headline}
          </h3>
          <p className="text-smoke max-w-[52ch] text-sm leading-relaxed">{APPLICANT.body}</p>
        </motion.div>

        {/* Company column */}
        <motion.div
          initial={{ opacity: 0, y: disabled ? 0 : 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASING_STANDARD, delay: disabled ? 0 : 0.12 }}
        >
          <p className="font-display text-smoke mb-3 text-xs tracking-widest uppercase">
            For companies
          </p>
          <h3
            className="text-ink mb-6 font-serif text-3xl leading-tight tracking-tight text-balance sm:text-4xl"
            style={{ whiteSpace: 'pre-line' }}
          >
            {COMPANY.headline}
          </h3>
          <p className="text-smoke max-w-[52ch] text-sm leading-relaxed">{COMPANY.body}</p>
        </motion.div>
      </div>
    </section>
  );
}
